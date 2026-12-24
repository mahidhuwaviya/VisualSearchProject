"""
app/api/v1/chat.py
──────────────────
Chat endpoints:
  POST /api/v1/chat/ai/stream  – streaming AI Product Assistant (Groq)
"""


import logging

from fastapi import APIRouter, Request, status
from fastapi.responses import StreamingResponse

from app.core.security import limiter
from app.models.chat import AIChatRequest
from app.services import chat_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["Chat"])


# ── AI Product Assistant ──────────────────────────────────────────────────────

@router.post(
    "/ai/stream",
    summary="Stream AI Product Assistant Response",
    description=(
        "Sends user messages to the Groq Llama-3.3-70b model, acting as a general "
        "shopping assistant. Returns a streaming SSE response."
    ),
)
@limiter.limit("10/30minute")
async def stream_ai_response(
    request: Request,
    body: AIChatRequest,
) -> StreamingResponse:
    """
    Returns a text/event-stream response: `data: <chunk>` frames, then
    `data: [DONE]`. If the AI service fails, the stream ends with an
    `event: error` frame instead.
    Frontend should consume via EventSource or fetch with ReadableStream.
    """
    async def event_generator():
        try:
            async for chunk in chat_service.stream_ai_chat(body.messages):
                # SSE format: "data: <content>\n\n"
                safe_chunk = chunk.replace("\n", "\\n")
                yield f"data: {safe_chunk}\n\n"
        except chat_service.ChatServiceError as exc:
            # The response has already started (status 200), so report the
            # failure as a named SSE event the client can tell apart from text.
            yield f"event: error\ndata: {exc}\n\n"
            return
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
