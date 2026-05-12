"""
app/models/hunt.py
──────────────────
Pydantic schemas for the Visual Search (Hunt) pipeline.
"""

from __future__ import annotations

from pydantic import BaseModel, HttpUrl, field_validator


# ── Gemini structured output ──────────────────────────────────────────────────

class GeminiProductAnalysis(BaseModel):
    """
    Schema enforced by the Gemini system prompt.
    Gemini will return JSON matching this shape.
    """
    product_name: str
    brand: str
    category: str
    tags: list[str]


# ── Serper shopping result ────────────────────────────────────────────────────

class ShoppingResult(BaseModel):
    title: str
    source: str                     # e.g. "Amazon.in", "Flipkart"
    link: str
    price: str | None = None        # Serper may omit price for some results
    image_url: str | None = None
    rating: float | None = None
    reviews: int | None = None


# ── Unified response returned to frontend ────────────────────────────────────

class HuntResponse(BaseModel):
    analysis: GeminiProductAnalysis
    shopping_results: list[ShoppingResult]
    retailers_found: list[str]      # de-duped list of retailer names


# ── Request models ────────────────────────────────────────────────────────────

class HuntTextRequest(BaseModel):
    """For text-based re-search (e.g., refine by product name)."""
    query: str
    country: str = "in"
