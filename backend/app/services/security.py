import hashlib, os, datetime as dt, jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from app.core.config import JWT_SECRET
def hash_pw(p, salt=None):
    salt = salt or os.urandom(16).hex()
    return salt + "$" + hashlib.pbkdf2_hmac("sha256", p.encode(), salt.encode(), 200_000).hex()
def check_pw(p, h): return hash_pw(p, h.split("$")[0]) == h
def make_token(uid, role): return jwt.encode({"sub": str(uid), "role": role, "exp": dt.datetime.utcnow() + dt.timedelta(hours=8)}, JWT_SECRET, "HS256")
def current(cred=Depends(HTTPBearer())):
    try: return jwt.decode(cred.credentials, JWT_SECRET, ["HS256"])
    except Exception: raise HTTPException(401, "Invalid token")
def need(*roles):
    def dep(c=Depends(current)):
        if c["role"] not in roles: raise HTTPException(403, "Forbidden")
        return c
    return dep
