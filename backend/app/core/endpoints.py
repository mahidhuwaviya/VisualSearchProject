"""
app/core/endpoints.py
─────────────────────
Centralised registry of ALL external API base URLs and paths.
Import the `Endpoints` singleton from here — never hardcode URLs in services.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class _SerperEndpoints:
    base: str = "https://google.serper.dev"
    shopping_search: str = "/shopping"




@dataclass(frozen=True)
class _GeminiEndpoints:
    """
    The google-genai SDK manages its own HTTP layer; these are kept for
    documentation.
    """
    base: str = "https://generativelanguage.googleapis.com"
    generate_content: str = "/v1beta/models/{model}:generateContent"


@dataclass(frozen=True)
class _GroqEndpoints:
    """
    The groq SDK manages its own HTTP; exposed here for documentation.
    """
    base: str = "https://api.groq.com"
    chat_completions: str = "/openai/v1/chat/completions"


@dataclass(frozen=True)
class _AllEndpoints:
    serper: _SerperEndpoints = _SerperEndpoints()

    gemini: _GeminiEndpoints = _GeminiEndpoints()
    groq: _GroqEndpoints = _GroqEndpoints()


# ── Public singleton ──────────────────────────────────────────────────────────
Endpoints = _AllEndpoints()
