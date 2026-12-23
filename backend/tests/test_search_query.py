"""Tests for how the Serper search query is built from Gemini's analysis."""

from app.services import vision_service
from tests.test_hunt import _mock_pipeline, _upload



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
