import os

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app
from app.security import contact_limiter

ADMIN = {"Authorization": "Bearer test-admin-token"}


@pytest.fixture()
def client():
    Base.metadata.drop_all(engine)
    contact_limiter.reset()
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(engine)


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_projects_seeded_in_order(client):
    r = client.get("/api/projects")
    assert r.status_code == 200
    ids = [p["id"] for p in r.json()]
    assert ids[0] == "rag-analyzer" and len(ids) == 4


def test_publications_and_profile(client):
    pubs = client.get("/api/publications").json()
    assert "Hallucination" in pubs[0]["title"]
    prof = client.get("/api/profile").json()
    assert prof["profile"]["name"] == "Israt Jahan"
    assert "phone" not in prof["profile"]  # hidden unless showPhone is true
    assert "Python" in client.get("/api/skills").json()["languages"]


def test_contact_valid(client):
    r = client.post("/api/contact", json={"name": "Ada", "email": "ada@example.com", "message": "Hello!"})
    assert r.status_code == 201 and r.json()["id"] == 1


def test_contact_invalid_email_422(client):
    r = client.post("/api/contact", json={"name": "Ada", "email": "nope", "message": "Hi"})
    assert r.status_code == 422
    assert r.json()["detail"][0]["loc"] == ["body", "email"]


def test_contact_blank_rejected(client):
    r = client.post("/api/contact", json={"name": "   ", "email": "a@example.com", "message": "x"})
    assert r.status_code == 422


def test_contact_honeypot_not_stored(client):
    r = client.post("/api/contact", json={"name": "Bot", "email": "b@example.com", "message": "spam", "website": "http://spam"})
    assert r.status_code == 201 and r.json()["id"] is None
    assert client.get("/api/admin/messages", headers=ADMIN).json() == []


def test_contact_rate_limited(client):
    body = {"name": "Ada", "email": "ada@example.com", "message": "Hi"}
    codes = [client.post("/api/contact", json=body).status_code for _ in range(4)]
    assert codes == [201, 201, 201, 429]


def test_admin_requires_token(client):
    assert client.get("/api/admin/messages").status_code == 401
    assert client.get("/api/admin/messages", headers={"Authorization": "Bearer wrong"}).status_code == 401


def test_admin_flow(client):
    client.post("/api/contact", json={"name": "Ada", "email": "ada@example.com", "message": "Hi"})
    msgs = client.get("/api/admin/messages", headers=ADMIN).json()
    assert len(msgs) == 1 and msgs[0]["read"] is False
    assert client.patch(f"/api/admin/messages/{msgs[0]['id']}/read", headers=ADMIN).json()["read"] is True
    assert client.get("/api/admin/messages?unread_only=true", headers=ADMIN).json() == []

    proj = {"id": "django-ecommerce", "name": "Django E-commerce Application", "tagline": "Updated", "stack": ["Django"],
            "highlights": ["Cart and checkout"], "repo": "", "demo": "", "sort_order": 3}
    assert client.put("/api/admin/projects/django-ecommerce", json=proj, headers=ADMIN).json()["tagline"] == "Updated"
    assert client.put("/api/admin/projects/other", json=proj, headers=ADMIN).status_code == 400
    assert client.delete("/api/admin/projects/django-ecommerce", headers=ADMIN).status_code == 204
    assert len(client.get("/api/projects").json()) == 3


def teardown_module():
    if os.path.exists("test_nexora.db"):
        os.remove("test_nexora.db")
