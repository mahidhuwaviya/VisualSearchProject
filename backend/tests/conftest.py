"""
Shared test setup.

Settings are read when app.core.config is imported, so dummy keys are set
before the app is imported. External services (Gemini, Serper, Groq) are
always mocked: the tests never call a real API.
"""

import os

os.environ.setdefault("GEMINI_API_KEY", "test-gemini-key")
os.environ.setdefault("GROQ_API_KEY", "test-groq-key")
os.environ.setdefault("SERPER_API_KEY", "test-serper-key")

import pytest
from fastapi.testclient import TestClient

from app.core.security import limiter
from app.main import app
from app.models.hunt import GeminiProductAnalysis, ShoppingResult


@pytest.fixture(autouse=True)
def reset_rate_limits():
    """Each test starts with fresh rate-limit counters."""
    limiter.reset()
    yield


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def sample_analysis():
    return GeminiProductAnalysis(
        product_name="Air Max 90",
        brand="Nike",
        category="Footwear",
        tags=["sneakers", "running", "white"],
    )


@pytest.fixture
def sample_results():
    return [
        ShoppingResult(title="Nike Air Max 90", source="Myntra", link="https://myntra.com/1", price="₹9,999"),
        ShoppingResult(title="Nike Air Max 90 White", source="Amazon.in", link="https://amazon.in/2", price="₹10,495"),
    ]
