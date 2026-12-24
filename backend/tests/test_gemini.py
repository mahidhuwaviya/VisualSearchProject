"""Tests for the Gemini call in vision_service, with the SDK client mocked."""

import asyncio
import json
from types import SimpleNamespace

import pytest

from app.core import clients
from app.services import vision_service


class FakeAsyncModels:
    def __init__(self, text):
        self.text = text
        self.calls = 0

    async def generate_content(self, **kwargs):
        self.calls += 1
        await asyncio.sleep(0)  # a real await: proves the call is async
        return SimpleNamespace(text=self.text)


class FakeSyncModels:
    def generate_content(self, **kwargs):
        raise AssertionError("the blocking sync client must not be used")


def _fake_client(monkeypatch, text):
    models = FakeAsyncModels(text)
    client = SimpleNamespace(models=FakeSyncModels(), aio=SimpleNamespace(models=models))
    monkeypatch.setattr(clients, "gemini", lambda: client)
    return models


def test_gemini_uses_async_client(monkeypatch):
    payload = {"product_name": "Air Max 90", "brand": "Nike", "category": "Footwear", "tags": ["sneakers"]}
    models = _fake_client(monkeypatch, json.dumps(payload))

    analysis = asyncio.run(vision_service._analyse_image_with_gemini(b"img", "image/jpeg"))

    assert models.calls == 1
    assert analysis.brand == "Nike"


def test_gemini_invalid_json_raises_value_error(monkeypatch):
    _fake_client(monkeypatch, "not json")

    with pytest.raises(ValueError):
        asyncio.run(vision_service._analyse_image_with_gemini(b"img", "image/jpeg"))
