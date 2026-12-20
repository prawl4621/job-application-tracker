import os
import secrets
from pathlib import Path
from flask import send_from_directory, abort

os.environ.setdefault("DATABASE_URL", "sqlite:///demo.db")
os.environ.setdefault("JWT_SECRET_KEY", secrets.token_urlsafe(48))
os.environ.setdefault("SECRET_KEY", secrets.token_urlsafe(48))
from app import app

app.config.update(MAX_CONTENT_LENGTH=32768, SESSION_COOKIE_SECURE=True,
                  SESSION_COOKIE_SAMESITE="Lax")
root = Path(__file__).parent / "dist"

@app.get("/")
@app.get("/<path:path>")
def frontend(path=""):
    if path.startswith("api/"):
        abort(404)
    return send_from_directory(root, path if (root / path).is_file() else "index.html")

@app.get("/healthz")
def healthcheck():
    return {"status": "ok"}
