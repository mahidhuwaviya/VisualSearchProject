"""
app/models/chat.py
──────────────────
Pydantic schemas for AI Product Assistant.
"""

from typing import Literal

from pydantic import BaseModel, Field

# Limits on what a client can send. The service only forwards the most recent
# messages to the model (see chat_service.MAX_HISTORY_MESSAGES).
MAX_MESSAGE_CHARS = 4000
MAX_REQUEST_MESSAGES = 100

# ── AI Product Assistant ──────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    # Only "user" and "assistant": a client must not be able to send its own
    # "system" message and override the assistant's instructions.
    role: Literal["user", "assistant"]
    content: str = Field(max_length=MAX_MESSAGE_CHARS)


class AIChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=MAX_REQUEST_MESSAGES)
