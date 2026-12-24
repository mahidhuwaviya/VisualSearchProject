"""
app/core/clients.py
───────────────────
Shared API clients, created once and reused by every request.

Creating a Gemini, Groq or httpx client per request rebuilds its connection
pool each time (new TCP + TLS handshakes to the same hosts). The app's lifespan
calls `open_clients()` at startup and `close_clients()` at shutdown.

The getters create a client on first use if startup hasn't run (e.g. in a
script or a unit test that calls a service directly).
"""

import logging

import httpx
from google import genai
from groq import AsyncGroq

from app.core.config import settings

logger = logging.getLogger(__name__)

# Default timeout for outbound HTTP calls; callers can still pass their own.
_HTTP_TIMEOUT = httpx.Timeout(15.0)

_gemini: genai.Client | None = None
_groq: AsyncGroq | None = None
_http: httpx.AsyncClient | None = None


def gemini() -> genai.Client:
    global _gemini
    if _gemini is None:
        _gemini = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _gemini


def groq() -> AsyncGroq:
    global _groq
    if _groq is None:
        _groq = AsyncGroq(api_key=settings.GROQ_API_KEY)
    return _groq


def http() -> httpx.AsyncClient:
    global _http
    if _http is None or _http.is_closed:
        _http = httpx.AsyncClient(timeout=_HTTP_TIMEOUT)
    return _http


def open_clients() -> None:
    """Create all clients at startup, so the first request doesn't pay for it."""
    gemini()
    groq()
    http()
    logger.info("API clients ready (Gemini, Groq, HTTP)")


async def close_clients() -> None:
    """Close the clients that hold open connections."""
    global _gemini, _groq, _http
    if _http is not None:
        await _http.aclose()
    if _groq is not None:
        await _groq.close()
    _gemini = _groq = _http = None
