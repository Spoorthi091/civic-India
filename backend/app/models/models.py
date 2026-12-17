import datetime as dt
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from app.database.db import Base

now = dt.datetime.utcnow


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, index=True, nullable=False)
    pw = Column(String, nullable=False)
    role = Column(String, default="citizen")  # citizen | parent | admin | reviewer
    full_name = Column(String, default="")
    phone = Column(String, default="")
    vehicle_number = Column(String, default="")
    preferred_language = Column(String, default="en")
    consent_notifications = Column(Boolean, default=False)
    sms_consent = Column(Boolean, default=False)
    email_consent = Column(Boolean, default=True)
    in_app_consent = Column(Boolean, default=True)
    created_at = Column(DateTime, default=now)


class Detection(Base):
    __tablename__ = "detections"
    id = Column(Integer, primary_key=True)
    category = Column(String, default="helmet")
    confidence = Column(Float, default=0.0)
    evidence_path = Column(String, nullable=True)
    status = Column(String, default="pending")  # pending | verified | rejected
    user_id = Column(Integer, nullable=True)
    reviewer_id = Column(Integer, nullable=True)
    created = Column(DateTime, default=now)
    note = Column(Text, default="")
    source = Column(String, default="model")
    uploader = Column(Integer, nullable=True)
    bounding_boxes = Column(Text, default="[]")
    is_simulated = Column(Boolean, default=False)
    location = Column(String, default="")


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, index=True)
    detection_id = Column(Integer, nullable=True)
    title = Column(String, default="CIVICGUARD AI – ROAD SAFETY ALERT")
    category = Column(String, default="helmet")
    body = Column(Text)
    channel = Column(String, default="in_app")  # in_app | sms | email
    delivery_status = Column(String, default="delivered")  # delivered | simulated
    is_read = Column(Boolean, default=False)
    rule_summary = Column(Text, default="")
    penalty_summary = Column(Text, default="")
    created = Column(DateTime, default=now)


class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    kind = Column(String)
    description = Column(Text)
    location_text = Column(String, default="")
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    status = Column(String, default="open")  # open | in_progress | resolved
    created = Column(DateTime, default=now)


class Audit(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    actor = Column(Integer)
    action = Column(String)
    created = Column(DateTime, default=now)


class Appeal(Base):
    __tablename__ = "appeals"
    id = Column(Integer, primary_key=True)
    detection_id = Column(Integer)
    user_id = Column(Integer)
    reason = Column(Text)
    status = Column(String, default="open")  # open | accepted | rejected
    decision = Column(Text, default="")
    created = Column(DateTime, default=now)


class Rule(Base):
    __tablename__ = "rules"
    id = Column(Integer, primary_key=True)
    category = Column(String, index=True)
    title = Column(String, default="")
    description = Column(Text, default="")
    what_wrong = Column(Text, default="")
    why_dangerous = Column(Text, default="")
    expected_behavior = Column(Text, default="")
    law = Column(String, default="")
    section = Column(String, default="Subject to official verification")
    penalty = Column(String, default="Pending Official Verification")
    additional_punishment = Column(Text, default="Disciplinary or legal action per applicable local/state law")
    repeat_offense_penalty = Column(Text, default="Escalated fine or legal action on repeat offence (Pending Official Verification)")
    jurisdiction = Column(String, default="India (Central)")
    source_url = Column(String, default="")
    last_verified = Column(String, default="Pending Official Verification")
    status = Column(String, default="UNVERIFIED")  # UNVERIFIED | VERIFIED
    is_educational_only = Column(Boolean, default=True)


class Progress(Base):
    __tablename__ = "progress"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    topic = Column(String)
    score = Column(Integer)
    created = Column(DateTime, default=now)


class Support(Base):
    __tablename__ = "support"
    id = Column(Integer, primary_key=True)
    kind = Column(String, default="support")
    email = Column(String)
    message = Column(Text)
    created = Column(DateTime, default=now)
