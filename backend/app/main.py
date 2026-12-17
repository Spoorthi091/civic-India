import json
import os
import shutil
import sys
import uuid

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from app.core import config  # noqa: E402,F401 (loads .env)
from app.database.db import Base, engine, get_db  # noqa: E402
from app.models.models import Audit, Detection, Notification, Report, User  # noqa: E402
from app.schemas.schemas import Decision, Login, PasswordChange, ProfileUpdate, Q, Reg, Rep  # noqa: E402
from app.services import assistant, notify, rules, security as s  # noqa: E402

Base.metadata.create_all(engine)

app = FastAPI(title="CivicGuard AI - Agentix Labs", version="1.0.0")
_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
os.makedirs("evidence", exist_ok=True)


def audit(db: Session, actor: int, action: str):
    db.add(Audit(actor=actor, action=action))
    db.commit()


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "CivicGuard AI",
        "company": "Agentix Labs",
        "demo_mode": os.getenv("DEMO_MODE") == "1",
        "model_configured": bool(os.getenv("HELMET_MODEL_PATH")),
    }


@app.post("/api/auth/register")
def register(r: Reg, db: Session = Depends(get_db)):
    if r.role not in ("citizen", "parent"):
        raise HTTPException(400, "Role not allowed")
    if len(r.password) < 8:
        raise HTTPException(400, "Password must be at least 8 characters")
    if db.query(User).filter_by(email=r.email).first():
        raise HTTPException(409, "An account with this email already exists")
    u = User(
        email=r.email,
        pw=s.hash_pw(r.password),
        role=r.role,
        full_name=r.full_name,
        phone=r.phone,
        vehicle_number=r.vehicle_number,
        preferred_language=r.preferred_language,
        consent_notifications=r.consent,
        sms_consent=bool(r.consent and r.phone),
        email_consent=r.consent,
        in_app_consent=True,
    )
    db.add(u)
    db.commit()
    return {"id": u.id, "email": u.email, "role": u.role}


@app.post("/api/auth/login")
def login(l: Login, db: Session = Depends(get_db)):
    u = db.query(User).filter_by(email=l.email).first()
    if not u or not s.check_pw(l.password, u.pw):
        raise HTTPException(401, "Invalid email or password")
    return {
        "token": s.make_token(u.id, u.role),
        "role": u.role,
        "email": u.email,
        "full_name": u.full_name,
        "preferred_language": u.preferred_language,
    }


@app.get("/api/auth/me")
def get_me(c=Depends(s.current), db: Session = Depends(get_db)):
    u = db.get(User, int(c["sub"]))
    if not u:
        raise HTTPException(404, "User not found")
    return {
        "id": u.id,
        "email": u.email,
        "role": u.role,
        "full_name": u.full_name,
        "phone": u.phone,
        "vehicle_number": u.vehicle_number,
        "preferred_language": u.preferred_language,
        "consent_notifications": u.consent_notifications,
        "sms_consent": u.sms_consent,
        "email_consent": u.email_consent,
        "in_app_consent": u.in_app_consent,
        "created_at": str(u.created_at),
    }


@app.put("/api/auth/me")
def update_me(p: ProfileUpdate, c=Depends(s.current), db: Session = Depends(get_db)):
    u = db.get(User, int(c["sub"]))
    if not u:
        raise HTTPException(404, "User not found")
    for field, val in p.model_dump(exclude_none=True).items():
        setattr(u, field, val)
    db.commit()
    audit(db, u.id, "profile_updated")
    return {"ok": True}


@app.post("/api/auth/change-password")
def change_password(p: PasswordChange, c=Depends(s.current), db: Session = Depends(get_db)):
    u = db.get(User, int(c["sub"]))
    if not u or not s.check_pw(p.current_password, u.pw):
        raise HTTPException(400, "Current password is incorrect")
    if len(p.new_password) < 8:
        raise HTTPException(400, "New password must be at least 8 characters")
    u.pw = s.hash_pw(p.new_password)
    db.commit()
    audit(db, u.id, "password_changed")
    return {"ok": True}


@app.post("/api/detections")
def detect(file: UploadFile = File(...), c=Depends(s.need("citizen", "admin", "reviewer")), db: Session = Depends(get_db)):
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(400, "JPEG, PNG, or WebP image required")
    ext = "png" if file.content_type == "image/png" else "jpg"
    path = f"evidence/{uuid.uuid4().hex}.{ext}"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    from ai.inference import detect_helmet

    res = detect_helmet(path)
    if res.get("error") == "model_unavailable":
        if os.getenv("DEMO_MODE") != "1":
            return res
        res = {
            "violation": True,
            "confidence": 0.87,
            "summary": "SIMULATED DEMO DETECTION (no trained YOLO model loaded): Rider appears to be travelling without a helmet. Requires human verification.",
            "source": "demo-mock",
            "is_simulated": True,
            "detections": [
                {"label": "motorcycle", "confidence": 0.94, "violation": False, "bbox_pct": [24, 38, 52, 50]},
                {"label": "rider", "confidence": 0.91, "violation": False, "bbox_pct": [34, 16, 30, 56]},
                {"label": "without_helmet", "confidence": 0.87, "violation": True, "bbox_pct": [41, 14, 16, 16]},
            ],
        }
    boxes = res.get("detections", [])
    d = Detection(
        confidence=res.get("confidence", 0.0),
        evidence_path=path,
        note=res.get("summary", ""),
        source=res.get("source", "model"),
        uploader=int(c["sub"]),
        bounding_boxes=json.dumps(boxes),
        is_simulated=bool(res.get("is_simulated", False) or res.get("source") == "demo-mock"),
    )
    db.add(d)
    db.commit()
    return {"id": d.id, "status": "pending", **res}


@app.get("/api/detections")
def list_det(c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    return [
        {
            "id": d.id,
            "category": d.category,
            "confidence": d.confidence,
            "status": d.status,
            "is_simulated": d.is_simulated,
            "source": d.source,
            "created": str(d.created),
        }
        for d in db.query(Detection).order_by(Detection.id.desc())
    ]


@app.get("/api/detections/my")
def my_detections(c=Depends(s.current), db: Session = Depends(get_db)):
    return [
        {
            "id": d.id,
            "category": d.category,
            "confidence": d.confidence,
            "status": d.status,
            "source": d.source,
            "is_simulated": d.is_simulated,
            "note": d.note,
            "bounding_boxes": json.loads(d.bounding_boxes or "[]"),
            "created": str(d.created),
        }
        for d in db.query(Detection).filter_by(uploader=int(c["sub"])).order_by(Detection.id.desc())
    ]


@app.post("/api/detections/{did}/decision")
def decide(did: int, x: Decision, c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    d = db.get(Detection, did)
    if not d:
        raise HTTPException(404, "Detection not found")
    d.status = "verified" if x.verified else "rejected"
    d.reviewer_id = int(c["sub"])
    if x.note:
        d.note = x.note
    dispatched = []
    if x.verified and x.user_email:
        u = db.query(User).filter_by(email=x.user_email).first()
        if u and u.consent_notifications:
            d.user_id = u.id
            notice = notify.build_structured_notice(db, d.category)
            if u.in_app_consent:
                db.add(
                    Notification(
                        user_id=u.id,
                        detection_id=d.id,
                        title=notice["title"],
                        category=d.category,
                        body=notice["body"],
                        channel="in_app",
                        delivery_status="delivered",
                        rule_summary=notice["rule_summary"],
                        penalty_summary=notice["penalty_summary"],
                    )
                )
                dispatched.append({"channel": "in_app", "status": "delivered"})
            ext_results = notify.send_sms_email(
                u.email,
                u.phone,
                notice["body"],
                sms_consent=u.sms_consent,
                email_consent=u.email_consent,
            )
            for er in ext_results:
                db.add(
                    Notification(
                        user_id=u.id,
                        detection_id=d.id,
                        title=notice["title"],
                        category=d.category,
                        body=notice["body"],
                        channel=er["channel"],
                        delivery_status=er["status"],
                        rule_summary=notice["rule_summary"],
                        penalty_summary=notice["penalty_summary"],
                    )
                )
            dispatched.extend(ext_results)
    audit(db, int(c["sub"]), f"decision:{did}:{d.status}")
    db.commit()
    return {"status": d.status, "dispatched": dispatched}


@app.get("/api/notifications")
def notes(c=Depends(s.current), db: Session = Depends(get_db)):
    return [
        n.body
        for n in db.query(Notification)
        .filter_by(user_id=int(c["sub"]), channel="in_app")
        .order_by(Notification.id.desc())
    ]


@app.get("/api/notifications/history")
def notification_history(c=Depends(s.current), db: Session = Depends(get_db)):
    rows = (
        db.query(Notification)
        .filter_by(user_id=int(c["sub"]))
        .order_by(Notification.id.desc())
        .all()
    )
    return [
        {
            "id": n.id,
            "detection_id": n.detection_id,
            "title": n.title,
            "category": n.category,
            "body": n.body,
            "channel": n.channel,
            "delivery_status": n.delivery_status,
            "is_read": n.is_read,
            "rule_summary": n.rule_summary,
            "penalty_summary": n.penalty_summary,
            "created": str(n.created),
        }
        for n in rows
    ]


@app.post("/api/notifications/{nid}/read")
def mark_read(nid: int, c=Depends(s.current), db: Session = Depends(get_db)):
    n = db.get(Notification, nid)
    if not n or n.user_id != int(c["sub"]):
        raise HTTPException(404)
    n.is_read = True
    db.commit()
    return {"ok": True}


@app.post("/api/reports")
def report(r: Rep, c=Depends(s.current), db: Session = Depends(get_db)):
    x = Report(user_id=int(c["sub"]), **r.model_dump())
    db.add(x)
    db.commit()
    return {"id": x.id, "status": x.status}


@app.get("/api/reports")
def my_reports(c=Depends(s.current), db: Session = Depends(get_db)):
    return [
        {
            "id": r.id,
            "kind": r.kind,
            "description": r.description,
            "location_text": r.location_text,
            "lat": r.lat,
            "lng": r.lng,
            "status": r.status,
            "created": str(r.created),
        }
        for r in db.query(Report).filter_by(user_id=int(c["sub"])).order_by(Report.id.desc())
    ]


@app.get("/api/rules-static")
def get_rules():
    return {"disclaimer": "Educational information only; not an official legal notice.", "rules": rules.RULES}


@app.post("/api/assistant")
def ask(q: Q):
    return {"answer": assistant.answer(q.question, q.lang), "lang": q.lang}


@app.get("/api/admin/stats")
def stats(c=Depends(s.need("admin")), db: Session = Depends(get_db)):
    q = lambda st: db.query(Detection).filter_by(status=st).count()
    return {
        "total": db.query(Detection).count(),
        "pending": q("pending"),
        "verified": q("verified"),
        "rejected": q("rejected"),
    }


from app.api.extra import router  # noqa: E402

app.include_router(router)
