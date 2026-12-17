from pydantic import BaseModel
from typing import Optional


class Reg(BaseModel):
    email: str
    password: str
    role: str = "citizen"
    consent: bool = False
    full_name: str = ""
    phone: str = ""
    vehicle_number: str = ""
    preferred_language: str = "en"


class Login(BaseModel):
    email: str
    password: str


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    vehicle_number: Optional[str] = None
    preferred_language: Optional[str] = None
    consent_notifications: Optional[bool] = None
    sms_consent: Optional[bool] = None
    email_consent: Optional[bool] = None
    in_app_consent: Optional[bool] = None


class PasswordChange(BaseModel):
    current_password: str
    new_password: str


class Decision(BaseModel):
    verified: bool
    note: str = ""
    user_email: Optional[str] = None


class Rep(BaseModel):
    kind: str
    description: str
    location_text: str = ""
    lat: Optional[float] = None
    lng: Optional[float] = None


class Q(BaseModel):
    question: str
    lang: str = "en"
