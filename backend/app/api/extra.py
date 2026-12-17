import datetime as dt
import json
import os
import shutil
import sys
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import Appeal, Audit, Detection, Notification, Progress, Report, Rule, Support, User
from app.services import security as s

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../..")))

router = APIRouter(prefix="/api")


def uid(c):
    return int(c["sub"])


def log(db, c, a):
    db.add(Audit(actor=uid(c), action=a))
    db.commit()


@router.get("/rules")
def rules(db: Session = Depends(get_db)):
    rows = db.query(Rule).order_by(Rule.id.asc()).all()
    return {
        "disclaimer": "Educational information only; does not replace official legal notices. Official enforcement requires authorized government procedures and human review.",
        "rules": [
            {
                "id": r.id,
                "category": r.category,
                "title": r.title,
                "description": r.description,
                "what_wrong": r.what_wrong,
                "why_dangerous": r.why_dangerous,
                "expected_behavior": r.expected_behavior,
                "law": r.law,
                "section": r.section,
                "penalty": r.penalty,
                "additional_punishment": r.additional_punishment,
                "repeat_offense_penalty": r.repeat_offense_penalty,
                "jurisdiction": r.jurisdiction,
                "source_url": r.source_url,
                "last_verified": r.last_verified,
                "status": r.status,
                "is_educational_only": r.is_educational_only,
            }
            for r in rows
        ],
    }


class RuleIn(BaseModel):
    category: str
    title: str = ""
    description: str = ""
    what_wrong: str = ""
    why_dangerous: str = ""
    expected_behavior: str = ""
    law: str = ""
    section: str = "Subject to official verification"
    penalty: str = "Pending Official Verification"
    additional_punishment: str = ""
    repeat_offense_penalty: str = ""
    jurisdiction: str = "India (Central)"
    source_url: str = ""
    last_verified: str = ""
    status: str = "VERIFIED"


@router.post("/admin/rules")
def add_rule(r: RuleIn, c=Depends(s.need("admin")), db: Session = Depends(get_db)):
    is_verified = r.status == "VERIFIED"
    if is_verified and not r.source_url.startswith("https://"):
        raise HTTPException(400, "Official https:// source URL required when status is VERIFIED")
    data = r.model_dump()
    if not is_verified or not data["penalty"].strip():
        data["penalty"] = "Pending Official Verification"
    x = Rule(**data, is_educational_only=not is_verified)
    db.add(x)
    db.commit()
    log(db, c, f"rule_added:{x.id}")
    return {"id": x.id, "status": x.status}


@router.put("/admin/rules/{rid}")
def verify_rule(rid: int, r: RuleIn, c=Depends(s.need("admin")), db: Session = Depends(get_db)):
    is_verified = r.status == "VERIFIED"
    if is_verified and not r.source_url.startswith("https://"):
        raise HTTPException(400, "Official https:// source URL required when status is VERIFIED")
    x = db.get(Rule, rid)
    if not x:
        raise HTTPException(404, "Rule not found")
    data = r.model_dump()
    if not is_verified or not data["penalty"].strip():
        data["penalty"] = "Pending Official Verification"
    for k, v in data.items():
        setattr(x, k, v)
    x.is_educational_only = not is_verified
    db.commit()
    log(db, c, f"rule_updated:{x.id}:{x.status}")
    return {"id": x.id, "status": x.status}


@router.get("/my/notices")
def my_notices(c=Depends(s.current), db: Session = Depends(get_db)):
    return [
        {
            "id": d.id,
            "category": d.category,
            "status": d.status,
            "created": str(d.created),
            "note": d.note,
            "source": d.source,
            "is_simulated": d.is_simulated,
        }
        for d in db.query(Detection).filter_by(user_id=uid(c), status="verified").order_by(Detection.id.desc())
    ]


@router.get("/admin/queue")
def queue(c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    return [
        {
            "id": d.id,
            "category": d.category,
            "confidence": d.confidence,
            "status": d.status,
            "created": str(d.created),
            "note": d.note,
            "source": d.source,
            "is_simulated": d.is_simulated,
            "bounding_boxes": json.loads(d.bounding_boxes or "[]"),
            "has_evidence": bool(d.evidence_path and os.path.exists(d.evidence_path)),
        }
        for d in db.query(Detection).order_by(Detection.id.desc())
    ]


@router.get("/admin/evidence/{did}")
def evidence(did: int, c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    d = db.get(Detection, did)
    if not d or not d.evidence_path or not os.path.exists(d.evidence_path):
        raise HTTPException(404, "Evidence file not found")
    log(db, c, f"evidence_view:{did}")
    return FileResponse(d.evidence_path)


class AppealIn(BaseModel):
    reason: str


@router.post("/detections/{did}/appeal")
def appeal(did: int, a: AppealIn, c=Depends(s.current), db: Session = Depends(get_db)):
    d = db.get(Detection, did)
    if not d or d.user_id != uid(c):
        raise HTTPException(404, "Detection notice not found")
    x = Appeal(detection_id=did, user_id=uid(c), reason=a.reason)
    db.add(x)
    db.commit()
    return {"id": x.id, "status": "open"}


@router.get("/appeals")
def appeals(c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    return [
        {
            "id": a.id,
            "detection_id": a.detection_id,
            "reason": a.reason,
            "status": a.status,
            "decision": a.decision,
            "created": str(a.created),
        }
        for a in db.query(Appeal).order_by(Appeal.id.desc())
    ]


@router.get("/my/appeals")
def my_appeals(c=Depends(s.current), db: Session = Depends(get_db)):
    return [
        {
            "id": a.id,
            "detection_id": a.detection_id,
            "reason": a.reason,
            "status": a.status,
            "decision": a.decision,
            "created": str(a.created),
        }
        for a in db.query(Appeal).filter_by(user_id=uid(c)).order_by(Appeal.id.desc())
    ]


class Res(BaseModel):
    upheld: bool
    decision: str = ""


@router.post("/appeals/{aid}/resolve")
def resolve(aid: int, r: Res, c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    a = db.get(Appeal, aid)
    if not a:
        raise HTTPException(404)
    a.status = "accepted" if r.upheld else "rejected"
    a.decision = r.decision
    if r.upheld:
        det = db.get(Detection, a.detection_id)
        if det:
            det.status = "rejected"
    db.commit()
    log(db, c, f"appeal:{aid}:{a.status}")
    return {"status": a.status}


class Staff(BaseModel):
    email: str
    password: str
    role: str
    full_name: str = ""


@router.post("/admin/users")
def staff(u: Staff, c=Depends(s.need("admin")), db: Session = Depends(get_db)):
    if u.role not in ("admin", "reviewer") or len(u.password) < 8:
        raise HTTPException(400, "Invalid role or password too short")
    if db.query(User).filter_by(email=u.email).first():
        raise HTTPException(409, "User already exists")
    db.add(User(email=u.email, pw=s.hash_pw(u.password), role=u.role, full_name=u.full_name))
    db.commit()
    log(db, c, "staff_created")
    return {"ok": True}


@router.get("/admin/reports")
def all_reports(c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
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
        for r in db.query(Report).order_by(Report.id.desc())
    ]


@router.post("/admin/reports/{rid}/{status}")
def set_report(rid: int, status: str, c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    r = db.get(Report, rid)
    if status not in ("open", "in_progress", "resolved") or not r:
        raise HTTPException(400, "Invalid report or status")
    r.status = status
    db.commit()
    log(db, c, f"report:{rid}:{status}")
    return {"status": status}


@router.get("/admin/audit")
def audit_logs(c=Depends(s.need("admin")), db: Session = Depends(get_db)):
    return [
        {"id": a.id, "actor": a.actor, "action": a.action, "created": str(a.created)}
        for a in db.query(Audit).order_by(Audit.id.desc()).limit(50)
    ]


class Score(BaseModel):
    topic: str
    score: int


@router.post("/progress")
def save(p: Score, c=Depends(s.current), db: Session = Depends(get_db)):
    db.add(Progress(user_id=uid(c), topic=p.topic, score=p.score))
    db.commit()
    return {"ok": True}


@router.get("/progress")
def prog(c=Depends(s.current), db: Session = Depends(get_db)):
    return [
        {"topic": p.topic, "score": p.score, "created": str(p.created)}
        for p in db.query(Progress).filter_by(user_id=uid(c)).order_by(Progress.id.desc())
    ]


class Sup(BaseModel):
    kind: str = "support"
    email: str
    message: str


@router.post("/support")
def support(x: Sup, db: Session = Depends(get_db)):
    db.add(Support(**x.model_dump()))
    db.commit()
    return {"ok": True}


@router.get("/admin/overview")
def overview(c=Depends(s.need("admin", "reviewer")), db: Session = Depends(get_db)):
    q = lambda st: db.query(Detection).filter_by(status=st).count()
    return {
        "total": db.query(Detection).count(),
        "pending": q("pending"),
        "verified": q("verified"),
        "rejected": q("rejected"),
        "notifications": db.query(Notification).count(),
        "reports": db.query(Report).count(),
        "quizzes": db.query(Progress).count(),
        "appeals": db.query(Appeal).count(),
        "users": db.query(User).count(),
    }


@router.post("/admin/retention/{days}")
def retention(days: int, c=Depends(s.need("admin")), db: Session = Depends(get_db)):
    cut = dt.datetime.utcnow() - dt.timedelta(days=days)
    n = 0
    for d in db.query(Detection).filter(Detection.created < cut, Detection.status != "pending"):
        if d.evidence_path and os.path.exists(d.evidence_path):
            os.remove(d.evidence_path)
            d.evidence_path = None
            n += 1
    db.commit()
    log(db, c, f"retention:{days}:{n}")
    return {"deleted": n}


@router.post("/detections/video")
def detect_vid(file: UploadFile = File(...), c=Depends(s.need("citizen", "admin", "reviewer")), db: Session = Depends(get_db)):
    if file.content_type not in ("video/mp4", "video/webm", "video/quicktime"):
        raise HTTPException(400, "MP4/WebM/MOV video required")
    path = f"evidence/{uuid.uuid4().hex}.mp4"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    from ai.helmet_detection.detector import detect_video

    res = detect_video(path)
    if res.get("error") == "model_unavailable":
        if os.getenv("DEMO_MODE") != "1":
            return res
        res = {
            "violation": True,
            "confidence": 0.87,
            "summary": "SIMULATED DEMO VIDEO DETECTION (no trained YOLO model loaded): Rider appears to be travelling without a helmet. Requires human verification.",
            "source": "demo-mock",
            "is_simulated": True,
            "frames_checked": 24,
            "detections": [
                {"label": "motorcycle", "confidence": 0.94, "violation": False, "bbox_pct": [24, 38, 52, 50]},
                {"label": "rider", "confidence": 0.91, "violation": False, "bbox_pct": [34, 16, 30, 56]},
                {"label": "without_helmet", "confidence": 0.87, "violation": True, "bbox_pct": [41, 14, 16, 16]},
            ],
        }
    if not res.get("violation"):
        return res
    d = Detection(
        confidence=res.get("confidence", 0.0),
        evidence_path=res.get("evidence_frame", path),
        note=res.get("summary", ""),
        source=res.get("source", "model"),
        uploader=uid(c),
        bounding_boxes=json.dumps(res.get("detections", [])),
        is_simulated=bool(res.get("is_simulated", False) or res.get("source") == "demo-mock"),
    )
    db.add(d)
    db.commit()
    return {"id": d.id, "status": "pending", **res}
