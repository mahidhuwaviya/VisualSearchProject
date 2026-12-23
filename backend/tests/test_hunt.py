"""Tests for the /api/v1/hunt endpoints, with Gemini and Serper mocked."""

import asyncio

import httpx

from app.services import vision_service


def _upload(content: bytes = b"fake-image-bytes", mime: str = "image/jpeg"):
    return {"file": ("photo.jpg", content, mime)}


def _mock_pipeline(monkeypatch, analysis, results, calls=None):
    async def fake_gemini(image_bytes, mime_type, model_name=None):
        return analysis

    async def fake_serper(query, client):
        if calls is not None:
            calls.append(query)
        return results

    monkeypatch.setattr(vision_service, "_analyse_image_with_gemini", fake_gemini)
    monkeypatch.setattr(vision_service, "_search_serper_shopping", fake_serper)


def test_health(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_image_hunt_returns_analysis_and_results(client, monkeypatch, sample_analysis, sample_results):
    calls = []
    _mock_pipeline(monkeypatch, sample_analysis, sample_results, calls)

    res = client.post("/api/v1/hunt/image", files=_upload())

    assert res.status_code == 200
    body = res.json()
    assert body["analysis"]["product_name"] == "Air Max 90"
    assert len(body["shopping_results"]) == 2
    assert body["retailers_found"] == ["Myntra", "Amazon.in"]
    assert calls == ["Nike Air Max 90"]


def test_image_hunt_rejects_unsupported_type(client):
    res = client.post("/api/v1/hunt/image", files=_upload(b"%PDF-1.4", "application/pdf"))
    assert res.status_code == 415


def test_image_hunt_quota_error_returns_503(client, monkeypatch):
    async def quota(*args, **kwargs):
        raise vision_service.GeminiQuotaError("quota")

    monkeypatch.setattr(vision_service, "_analyse_image_with_gemini", quota)

    res = client.post("/api/v1/hunt/image", files=_upload())
    assert res.status_code == 503


def test_image_hunt_non_specific_analysis_returns_422(client, monkeypatch, sample_results):
    vague = vision_service.GeminiProductAnalysis(
        product_name="Unknown product", brand="Unknown", category="General", tags=[]
    )
    _mock_pipeline(monkeypatch, vague, sample_results)

    res = client.post("/api/v1/hunt/image", files=_upload())
    assert res.status_code == 422


def test_text_hunt_returns_results(client, monkeypatch, sample_results):
    async def fake_serper(query, client):
        assert query == "nike air max"
        return sample_results

    monkeypatch.setattr("app.api.v1.hunt._search_serper_shopping", fake_serper)

    res = client.post("/api/v1/hunt/text", json={"query": "  nike air max  "})
    assert res.status_code == 200
    assert [r["source"] for r in res.json()] == ["Myntra", "Amazon.in"]


def test_text_hunt_rejects_blank_query(client):
    res = client.post("/api/v1/hunt/text", json={"query": "   "})
    assert res.status_code == 400


def test_text_hunt_timeout_returns_503(client, monkeypatch):
    async def timeout(query, client):
        raise httpx.ReadTimeout("slow")

    monkeypatch.setattr("app.api.v1.hunt._search_serper_shopping", timeout)

    res = client.post("/api/v1/hunt/text", json={"query": "shoes"})
    assert res.status_code == 503


async def _serper_response(payload):
    class FakeClient:
        async def post(self, url, json, headers, timeout):
            return httpx.Response(200, json=payload, request=httpx.Request("POST", url))

    return await vision_service._search_serper_shopping("shoes", FakeClient())


def test_serper_results_put_priority_retailers_first():
    payload = {
        "shopping": [
            {"title": "A", "source": "SomeShop", "link": "https://someshop.com/a"},
            {"title": "B", "source": "Flipkart", "link": "https://flipkart.com/b", "price": "₹999"},
        ]
    }
    results = asyncio.run(_serper_response(payload))
    assert [r.source for r in results] == ["Flipkart", "SomeShop"]
    assert results[0].price == "₹999"


def test_search_query_skips_unknown_brand_in_any_case():
    def query(brand):
        return vision_service._build_search_query(
            vision_service.GeminiProductAnalysis(
                product_name=" Leather Tote Bag ", brand=brand, category="Bags", tags=["tote"]
            )
        )

    assert query("Unknown") == "Leather Tote Bag"
    assert query("unknown") == "Leather Tote Bag"
    assert query("UNKNOWN ") == "Leather Tote Bag"
    assert query("") == "Leather Tote Bag"
    assert query("Coach") == "Coach Leather Tote Bag"


def test_image_hunt_searches_without_lowercase_unknown_brand(client, monkeypatch, sample_results):
    calls = []
    analysis = vision_service.GeminiProductAnalysis(
        product_name="Leather Tote Bag", brand="unknown", category="Bags", tags=["tote"]
    )
    _mock_pipeline(monkeypatch, analysis, sample_results, calls)

    res = client.post("/api/v1/hunt/image", files=_upload())

    assert res.status_code == 200
    assert calls == ["Leather Tote Bag"]
