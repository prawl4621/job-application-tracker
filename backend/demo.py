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

from datetime import date, timedelta
from flask_jwt_extended import create_access_token
from models import User, Application, db

@app.post("/api/guest")
def guest():
    user = User(email=secrets.token_hex(16)+"@example.invalid", password_hash="disabled")
    db.session.add(user)
    db.session.flush()
    rows = [("Lumen Works", "Backend Intern", "interview"),
            ("Atlas Labs", "Software Engineer", "applied"),
            ("Cedar Studio", "Web Developer", "offer")]
    for i, (company, role, stage) in enumerate(rows):
        db.session.add(Application(user_id=user.id, company_name=company,
            role_title=role, status=stage, date_applied=date.today()-timedelta(days=3*i+1)))
    db.session.commit()
    return {"access_token": create_access_token(identity=str(user.id))}
