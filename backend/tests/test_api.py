import json

import pytest
from fastapi.testclient import TestClient

from app import store
from app.main import app
from app.models import Area


@pytest.fixture()
def client():
    store.load_areas.cache_clear()
    with TestClient(app) as c:
        yield c


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["areas"] >= 1


def test_list_areas(client):
    r = client.get("/api/areas")
    assert r.status_code == 200
    slugs = [a["slug"] for a in r.json()]
    assert "andheri-west" in slugs


def test_area_detail(client):
    r = client.get("/api/areas/andheri-west")
    assert r.status_code == 200
    body = r.json()
    assert body["headline"]["asking_psf"]["value"] == 40059
    rr = body["headline"]["ready_reckoner"]
    assert rr["low_per_sqft"] == round(126160 / 10.764)
    assert rr["high_per_sqft"] == round(297520 / 10.764)
    assert body["signals_under_construction"] == 5


def test_unknown_area(client):
    assert client.get("/api/areas/nowhere").status_code == 404


def test_unknown_source_is_rejected():
    data = json.loads((store.DEFAULT_DATA_DIR / "andheri-west.json").read_text())
    data["micromarkets"][0]["source_id"] = "does-not-exist"
    with pytest.raises(ValueError):
        Area.model_validate(data)
