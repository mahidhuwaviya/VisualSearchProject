"""
app/services/vision_service.py

Visual Hunt pipeline:
  A. Receive UploadFile, validated without loading all bytes into RAM first.
  B. Send image bytes to Gemini for structured product JSON.
  C. Search Serper Shopping with the identified product.
  D. Return a unified HuntResponse.
"""

import asyncio
import json
import logging
from typing import Any

import httpx
from fastapi import UploadFile
from google import genai
from google.genai import errors as genai_errors
from google.genai import types as genai_types

from app.core.config import settings
from app.core.endpoints import Endpoints
from app.models.hunt import GeminiProductAnalysis, HuntResponse, ShoppingResult

logger = logging.getLogger(__name__)

_MAX_FILE_BYTES = 10 * 1024 * 1024
_PRIORITY_RETAILERS = {"amazon.in", "flipkart.com", "myntra.com"}

_GEMINI_SYSTEM_INSTRUCTION = """
You are an expert product identification AI for the VisualHunt shopping platform.

Given an image, identify the product and respond ONLY with valid JSON (no markdown,
no code blocks, no extra text) in exactly this structure:

{
  "product_name": "<concise product name>",
  "brand": "<brand name or 'Unknown'>",
  "category": "<product category, e.g. 'Footwear', 'Electronics', 'Clothing'>",
  "tags": ["<tag1>", "<tag2>", "<tag3>"]
}

Rules:
- product_name must be specific enough to be searched on a shopping site.
- brand must be the manufacturer brand, not the retailer.
- tags must contain 3-6 relevant keywords useful for shopping search.
- If a field cannot be determined, use a sensible default string, never null.
""".strip()


class GeminiQuotaError(Exception):
    """Raised when the Gemini API returns 429 / RESOURCE_EXHAUSTED."""


class GeminiServiceError(Exception):
    """Raised for non-retryable Gemini API errors."""


class FileTooLargeError(Exception):
    """Raised when an upload is over the 10 MB limit."""


class HuntResult:
    """Wraps HuntResponse for the route layer."""

    def __init__(self, response: HuntResponse):
        self.response = response


async def read_upload_file(file: UploadFile) -> bytes:
    """
    Read the UploadFile in chunks and enforce the 10 MB size limit.

    Raises FileTooLargeError if the file exceeds the limit.
    """
    chunks: list[bytes] = []
    total = 0
    chunk_size = 64 * 1024

    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break

        total += len(chunk)
        if total > _MAX_FILE_BYTES:
            raise FileTooLargeError("File exceeds the 10 MB limit.")
        chunks.append(chunk)

    return b"".join(chunks)


async def _analyse_image_with_gemini(
    image_bytes: bytes,
    mime_type: str,
    model_name: str = settings.GEMINI_MODEL,
) -> GeminiProductAnalysis:
    """
    Send image bytes to Gemini and parse structured JSON.

    Raises:
        GeminiQuotaError: Gemini quota was exhausted.
        GeminiServiceError: Gemini returned an API/service error.
        ValueError: Gemini returned empty or invalid JSON.
    """
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    image_part = genai_types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

    try:
        # Use the async client: the sync call would block the event loop, so one
        # slow Gemini request would stall every other request on this worker.
        response = await client.aio.models.generate_content(
            model=model_name,
            contents=[image_part],
            config=genai_types.GenerateContentConfig(
                system_instruction=_GEMINI_SYSTEM_INSTRUCTION,
                temperature=0.1,
                response_mime_type="application/json",
            ),
        )
    except genai_errors.ClientError as exc:
        status_code = getattr(exc, "status_code", None) or getattr(exc, "code", 0)
        if status_code == 429 or "RESOURCE_EXHAUSTED" in str(exc):
            logger.warning("Gemini quota exhausted: %s", exc)
            raise GeminiQuotaError("Gemini API quota exceeded.") from exc

        logger.error("Gemini ClientError (%s): %s", status_code, exc)
        raise GeminiServiceError(f"Gemini API error: {exc}") from exc
    except Exception as exc:
        logger.error("Unexpected Gemini error: %s", exc)
        raise GeminiServiceError(f"Gemini unexpected error: {exc}") from exc

    if not response or not response.text:
        raise ValueError("Gemini returned an empty response.")

    raw_text = response.text.strip()
    logger.debug("Gemini raw response: %s", raw_text)

    try:
        data: dict[str, Any] = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        logger.error("Gemini returned non-JSON: %s | error: %s", raw_text, exc)
        raise ValueError(f"Gemini did not return valid JSON: {exc}") from exc

    return GeminiProductAnalysis(**data)


async def _search_serper_shopping(
    query: str,
    client: httpx.AsyncClient,
) -> list[ShoppingResult]:
    url = f"{Endpoints.serper.base}{Endpoints.serper.shopping_search}"
    headers = {
        "X-API-KEY": settings.SERPER_API_KEY,
        "Content-Type": "application/json",
    }
    payload: dict[str, Any] = {
        "q": query,
        "gl": "in",
        "hl": "en",
        "num": 20,
    }

    resp = await client.post(url, json=payload, headers=headers, timeout=15)
    resp.raise_for_status()

    raw: dict[str, Any] = resp.json()
    shopping_items: list[dict[str, Any]] = raw.get("shopping", [])

    results: list[ShoppingResult] = []
    for item in shopping_items:
        link = item.get("link") or item.get("productLink") or ""
        results.append(
            ShoppingResult(
                title=item.get("title", ""),
                source=item.get("source", ""),
                link=link,
                price=item.get("price"),
                image_url=item.get("imageUrl"),
                rating=item.get("rating"),
                reviews=item.get("ratingCount"),
            )
        )

    results.sort(
        key=lambda r: 0
        if any(p in r.source.lower() or p in r.link.lower() for p in _PRIORITY_RETAILERS)
        else 1
    )
    return results


def _has_meaningful_gemini_analysis(analysis: GeminiProductAnalysis | None) -> bool:
    """Return True only when Gemini produced usable product identity."""
    if analysis is None:
        return False

    product_name = analysis.product_name.strip().lower()
    brand = analysis.brand.strip().lower()
    category = analysis.category.strip().lower()
    tags = {tag.strip().lower() for tag in analysis.tags}

    placeholder_products = {
        "",
        "product",
        "product from image",
        "unknown",
        "unknown product",
    }
    placeholder_categories = {"", "general", "unknown"}
    placeholder_tags = {"visual-search"}

    if product_name in placeholder_products:
        return False
    if brand == "unknown" and category in placeholder_categories:
        return False
    if tags and tags.issubset(placeholder_tags):
        return False

    return True


def _build_search_query(analysis: GeminiProductAnalysis) -> str:
    """Brand + product name, leaving out a missing brand ("Unknown", "unknown", blank)."""
    brand = analysis.brand.strip()
    product_name = analysis.product_name.strip()
    if brand.lower() in {"", "unknown"}:
        return product_name
    return f"{brand} {product_name}"


async def run_visual_hunt(file: UploadFile) -> HuntResult:
    """Run the live image analysis and shopping search pipeline."""
    mime_type = file.content_type or "image/jpeg"
    image_bytes = await read_upload_file(file)

    analysis = None
    last_error: Exception | None = None

    for attempt in range(1, settings.API_CALL_RETRIES + 1):
        try:
            analysis = await _analyse_image_with_gemini(
                image_bytes,
                mime_type,
                model_name=settings.GEMINI_MODEL,
            )
            logger.info("Gemini (%s) identified: %s", settings.GEMINI_MODEL, analysis.product_name)
            break
        except GeminiQuotaError:
            raise
        except GeminiServiceError as exc:
            logger.error("Gemini error on attempt %d: %s", attempt, exc)
            last_error = exc
            if attempt < settings.API_CALL_RETRIES:
                await asyncio.sleep(0.5 * attempt)
        except Exception as exc:
            last_error = exc
            break

    if analysis is None:
        raise GeminiServiceError("Gemini failed to identify the product.") from last_error
    if not _has_meaningful_gemini_analysis(analysis):
        logger.warning("Gemini returned non-specific analysis: %s", analysis.model_dump())
        raise ValueError("Gemini returned non-specific product data.")

    search_query = _build_search_query(analysis)

    async with httpx.AsyncClient() as client:
        shopping_results = await _search_serper_shopping(search_query, client)

    retailers_found = list(dict.fromkeys(r.source for r in shopping_results if r.source))
    logger.info("Serper returned %d results, retailers: %s", len(shopping_results), retailers_found[:5])

    return HuntResult(
        HuntResponse(
            analysis=analysis,
            shopping_results=shopping_results,
            retailers_found=retailers_found,
        )
    )
