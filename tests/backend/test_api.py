import io
import os
import sys

sys.path.insert(0, os.path.abspath("backend"))
sys.path.insert(0, os.path.abspath("."))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402

c = TestClient(app)


def _tok(e, p="password1", **k):
    c.post("/api/auth/register", json={"email": e, "password": p, **k})
    r = c.post("/api/auth/login", json={"email": e, "password": p})
    return {"Authorization": "Bearer " + r.json()["token"]}


def test_health():
    r = c.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_auth_and_rbac():
    t = _tok("a@x.com", consent=True)
    assert c.get("/api/admin/stats", headers=t).status_code == 403
    me = c.get("/api/auth/me", headers=t)
    assert me.status_code == 200
    assert me.json()["email"] == "a@x.com"


def test_staff_role_blocked():
    assert c.post("/api/auth/register", json={"email": "b@x.com", "password": "password1", "role": "admin"}).status_code == 400


def test_assistant_multilingual():
    assert "112" in c.post("/api/assistant", json={"question": "emergency", "lang": "hi"}).json()["answer"]
    assert "హెల్మెట్" in c.post("/api/assistant", json={"question": "helmet", "lang": "te"}).json()["answer"]


def test_full_workflow():
    os.environ["DEMO_MODE"] = "1"
    os.environ.pop("HELMET_MODEL_PATH", None)
    from app.database.db import Session
    from app.models.models import User
    from app.services.security import hash_pw

    db = Session()
    if not db.query(User).filter_by(email="adm@x.com").first():
        db.add(User(email="adm@x.com", pw=hash_pw("password1"), role="admin"))
        db.commit()
    adm = {"Authorization": "Bearer " + c.post("/api/auth/login", json={"email": "adm@x.com", "password": "password1"}).json()["token"]}
    cit = _tok("cit@x.com", consent=True, phone="+919999999999")
    d = c.post("/api/detections", files={"file": ("a.jpg", io.BytesIO(b"x"), "image/jpeg")}, headers=adm).json()
    assert d["status"] == "pending" and d["source"] == "demo-mock" and d["is_simulated"] is True
    assert len(d["detections"]) >= 1
    assert (
        c.post(
            "/api/admin/rules",
            headers=adm,
            json={
                "category": "helmet",
                "title": "Riding without a helmet",
                "description": "d",
                "law": "TEST LAW",
                "section": "S-TEST",
                "penalty": "TEST-PENALTY",
                "source_url": "https://example.gov.in",
                "last_verified": "2026-12-17",
            },
        ).status_code
        == 200
    )
    dec = c.post(f"/api/detections/{d['id']}/decision", headers=adm, json={"verified": True, "user_email": "cit@x.com"})
    assert dec.status_code == 200
    n = c.get("/api/notifications", headers=cit).json()
    assert "TEST-PENALTY" in n[0] and "not an official challan" in n[0]
    hist = c.get("/api/notifications/history", headers=cit).json()
    assert len(hist) >= 1
    assert c.post(f"/api/detections/{d['id']}/appeal", headers=cit, json={"reason": "wrong"}).status_code == 200
    assert c.get("/api/admin/queue", headers=cit).status_code == 403
