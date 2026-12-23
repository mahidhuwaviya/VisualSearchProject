"""
app/services/chat_service.py
─────────────────────────────
AI Product Assistant powered by Groq (llama-3.3-70b-versatile).

- Streams the response token-by-token via Server-Sent Events.
- General purpose shopping assistant.
"""


import asyncio
import logging
from typing import AsyncGenerator

from groq import AsyncGroq

from app.core.config import settings
from app.models.chat import ChatMessage

logger = logging.getLogger(__name__)

# ── System prompt template ────────────────────────────────────────────────────
_SYSTEM_PROMPT = """
You are the VisualHunt AI Assistant — an expert shopping advisor.
Help the user with product-related questions. Be concise, friendly, and helpful.
Use clear, friendly English. Keep answers concise (2–4 sentences) unless the
user asks for more detail.
""".strip()

# Only the most recent messages are sent to the model, which keeps token use
# (and cost) bounded however long the conversation gets.
MAX_HISTORY_MESSAGES = 20

# ──────────────────────────────────────────────────────────────────────────────
# Streaming inference
# ──────────────────────────────────────────────────────────────────────────────

async def stream_ai_chat(
    messages: list[ChatMessage],
) -> AsyncGenerator[str, None]:
    """
    Yields plain-text chunks for StreamingResponse (caller adds SSE framing).
    """
    try:
        groq_messages = [{"role": "system", "content": _SYSTEM_PROMPT}]
        recent = messages[-MAX_HISTORY_MESSAGES:]
        groq_messages += [{"role": m.role, "content": m.content} for m in recent]

        client = AsyncGroq(api_key=settings.GROQ_API_KEY)

        stream = await client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=groq_messages,
            temperature=0.7,
            max_tokens=1024,
            stream=True,
        )

        async for chunk in stream:
            delta = chunk.choices[0].delta
            if delta and delta.content:
                yield delta.content

    except Exception as exc:
        logger.error("Groq streaming error: %s", exc)
        yield f"\n[Error: AI service temporarily unavailable. Please try again.]"
