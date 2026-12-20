import secrets
from datetime import date, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from models import db, User, Application

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'User already exists'}), 409

    user = User(email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    return jsonify({'message': 'User created successfully'}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    access_token = create_access_token(identity=str(user.id))
    return jsonify({'access_token': access_token, 'user_id': user.id}), 201

@auth_bp.post("/guest")
def guest():
    user = User(email=secrets.token_hex(16)+"@example.invalid", password_hash="disabled")
    db.session.add(user)
    db.session.flush()
    rows = [
        ("Linear", "Frontend Engineer", "interview", 0, "Prepare a short walkthrough of my React project."),
        ("Stripe", "Software Engineer Intern", "applied", 1, "Applied through the careers page."),
        ("Figma", "Full Stack Engineer", "oa", 3, "Review arrays and graph traversal."),
        ("Notion", "Backend Engineer", "offer", 4, "Compare benefits and start dates."),
        ("Spotify", "Web Developer", "applied", 6, ""),
        ("Vercel", "Developer Experience Engineer", "interview", 8, "Bring examples of API documentation."),
        ("Airbnb", "Software Engineer", "rejected", 10, ""),
        ("Dropbox", "Platform Engineer", "applied", 12, ""),
        ("GitHub", "Engineering Intern", "oa", 13, ""),
        ("Asana", "Product Engineer", "applied", 16, ""),
        ("Shopify", "Full Stack Developer", "rejected", 20, ""),
        ("Stripe", "Backend Engineer", "interview", 23, ""),
    ]
    for company, role, stage, days, notes in rows:
        db.session.add(Application(user_id=user.id, company_name=company,
            role_title=role, status=stage, notes=notes, date_applied=date.today()-timedelta(days=days)))
    db.session.commit()
    return {"access_token": create_access_token(identity=str(user.id))}
