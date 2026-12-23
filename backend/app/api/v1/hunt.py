"""
app/api/v1/hunt.py
──────────────────
Visual Search endpoints — the primary pipeline of VisualHunt.

POST /api/v1/hunt/image   – upload image → AI analysis + shopping results
POST /api/v1/hunt/text    – text-based product search (re-search / refinement)

Design notes:
- MIME type validated from Content-Type header before any read occurs.
- File bytes are streamed in 64 KB chunks (vision_service.read_upload_file)
  so we never load >10 MB into RAM upfront.
- Gemini quota exhaustion (429) returns 503 Service Unavailable.

Error contract:
  200  OK      – results
  413  –       file > 10 MB
  415  –       unsupported MIME type
  422  –       Gemini couldn't identify a specific product
  502  –       Gemini error (including invalid JSON after retries) or Serper error
  503  –       AI quota exhausted
"""

import logging
from typing import Annotated

import httpx
from fastapi import APIRouter, File, HTTPException, Request, UploadFile, status

from app.core.security import limiter
from app.models.hunt import HuntResponse, HuntTextRequest, ShoppingResult
from app.services.vision_service import (
    FileTooLargeError,
    GeminiQuotaError,
    GeminiServiceError,
    _search_serper_shopping,
    run_visual_hunt,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/hunt", tags=["Visual Hunt"])

_ALLOWED_MIME = {"image/jpeg", "image/png", "image/webp", "image/gif", "image/heic"}


@router.post(
    "/image",
    response_model=HuntResponse,
    summary="Visual Product Search",
    status_code=status.HTTP_200_OK,
)
@limiter.limit("10/minute")
async def hunt_by_image(
    request: Request,
    file: Annotated[
        UploadFile,
        File(description="Product image (JPEG, PNG, WebP, HEIC — max 10 MB)"),
    ],
):
    """
    Pipeline: UploadFile → stream-read → Gemini 2.0 Flash → Serper Shopping.

    Live Visual Search pipeline using Gemini 2.0 Flash for analysis and
    Serper.dev for real-time shopping results.

    - Gemini Quota Hit (429) → 503 Service Unavailable
    """
    mime_type = file.content_type or "image/jpeg"
    if mime_type not in _ALLOWED_MIME:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '{mime_type}'. Use JPEG, PNG, or WebP.",
        )

    try:
        hunt_result = await run_visual_hunt(file=file)
    except FileTooLargeError as exc:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=str(exc),
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )
    except GeminiServiceError as exc:
        logger.error("Gemini service error: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI analysis service unavailable. Please try again.",
        )
    except GeminiQuotaError as exc:
        logger.warning("Gemini quota exhausted: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI quota exhausted. Please try again later.",
        )
    except Exception as exc:
        logger.error("Visual hunt pipeline error: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Visual search temporarily unavailable. Please try again.",
        )

    return hunt_result.response


@router.post(
    "/text",
    response_model=list[ShoppingResult],
    summary="Text-based Product Search",
    status_code=status.HTTP_200_OK,
)
@limiter.limit("20/minute")
async def hunt_by_text(
    request: Request,
    body: HuntTextRequest,
):
    """
    Accepts a free-text query and returns Serper Shopping results.

    Error contract:
      200  – results (may be empty list if no matches)
      400  – query is blank
      429  – rate-limit exceeded
      502  – Serper API returned an error
      503  – Serper unreachable
    """
    if not body.query or not body.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Search query must not be empty.",
        )

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            results = await _search_serper_shopping(body.query.strip(), client)
    except httpx.TimeoutException:
        logger.error("Serper API timed out for query: %s", body.query)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Shopping search timed out. Please try again.",
        )
    except httpx.HTTPStatusError as exc:
        logger.error("Serper API HTTP error %s: %s", exc.response.status_code, exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Shopping search service returned an error. Please try again.",
        )
    except Exception as exc:
        logger.error("Unexpected text search error: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Shopping search temporarily unavailable. Please try again.",
        )

    return results
