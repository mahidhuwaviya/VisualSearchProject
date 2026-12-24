"""The shared API clients are created once at startup and reused."""

import asyncio

from fastapi.testclient import TestClient

from app.core import clients
from app.main import app


def test_clients_are_created_once_and_reused():
    with TestClient(app):
        first = (clients.gemini(), clients.groq(), clients.http())
        second = (clients.gemini(), clients.groq(), clients.http())
        assert all(a is b for a, b in zip(first, second))
        assert not clients.http().is_closed


def test_shutdown_closes_the_http_client():
    with TestClient(app):
        http = clients.http()
    assert http.is_closed


def test_http_client_is_recreated_after_close():
    first = clients.http()
    asyncio.run(clients.close_clients())
    second = clients.http()
    assert second is not first
    assert not second.is_closed
    asyncio.run(clients.close_clients())
