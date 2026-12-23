"""Tests for the streaming assistant endpoint, with Groq mocked."""

from app.services import chat_service


def _mock_stream(monkeypatch, chunks, seen=None):
    async def fake_stream(messages):
        if seen is not None:
            seen.extend(messages)
        for chunk in chunks:
            yield chunk

    monkeypatch.setattr(chat_service, "stream_ai_chat", fake_stream)


def test_chat_streams_sse_frames(client, monkeypatch):
    _mock_stream(monkeypatch, ["Hello", " there\nfriend"])

    res = client.post(
        "/api/v1/chat/ai/stream",
        json={"messages": [{"role": "user", "content": "hi"}]},
    )

    assert res.status_code == 200
    assert res.headers["content-type"].startswith("text/event-stream")
    assert res.text == "data: Hello\n\ndata:  there\\nfriend\n\ndata: [DONE]\n\n"


def test_chat_requires_messages(client):
    res = client.post("/api/v1/chat/ai/stream", json={})
    assert res.status_code == 422
