"""
app/models/chat.py
──────────────────
Pydantic schemas for AI Product Assistant.
"""

from pydantic import BaseModel

# ── AI Product Assistant ──────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str           # "user" | "assistant"
    content: str


class AIChatRequest(BaseModel):
    messages: list[ChatMessage]
