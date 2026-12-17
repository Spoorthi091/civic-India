import os
from pathlib import Path

# Load .env from backend/ or project root if present
for env_path in [
    Path(__file__).resolve().parents[2] / ".env",
    Path(__file__).resolve().parents[3] / ".env",
]:
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./civicguard.db")
JWT_SECRET = os.getenv("JWT_SECRET", "civicguard-dev-secret-change-in-prod")
DEMO_MODE = os.getenv("DEMO_MODE", "1")
HELMET_MODEL_PATH = os.getenv("HELMET_MODEL_PATH", "")
SMS_API_URL = os.getenv("SMS_API_URL", "")
SMS_API_KEY = os.getenv("SMS_API_KEY", "")
