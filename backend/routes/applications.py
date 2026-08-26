from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Application
from datetime import datetime

applications_bp = Blueprint('applications', __name__)

@applications_bp.route('/applications', methods=['GET'])
@jwt_required()
def get_applications():
    user_id = get_jwt_identity()
    applications = Application.query.filter_by(user_id=user_id).all()

    result = []
    for app in applications:
        result.append({
            'id': app.id,
            'company_name': app.company_name,
            'role_title': app.role_title,
            'status': app.status,
            'date_applied': app.date_applied.isoformat(),
            'job_link': app.job_link,
            'notes': app.notes
        })

    return jsonify(result), 200


@applications_bp.route('/applications', methods=['POST'])
@jwt_required()
def create_application():
    user_id = get_jwt_identity()
    data = request.get_json()

    new_app = Application(
        user_id=user_id,
        company_name=data.get('company_name'),
        role_title=data.get('role_title'),
        status=data.get('status', 'applied'),
        date_applied=datetime.strptime(data.get('date_applied'), '%Y-%m-%d').date(),
        job_link=data.get('job_link'),
        notes=data.get('notes')
    )

    db.session.add(new_app)
    db.session.commit()

    return jsonify({'message': 'Application created', 'id': new_app.id}), 201


@applications_bp.route('/applications/<int:app_id>', methods=['PUT'])
@jwt_required()
def update_application(app_id):
    user_id = get_jwt_identity()
    app = Application.query.filter_by(id=app_id, user_id=user_id).first()

    if not app:
        return jsonify({'error': 'Application not found'}), 404

    data = request.get_json()
    app.company_name = data.get('company_name', app.company_name)
    app.role_title = data.get('role_title', app.role_title)
    app.status = data.get('status', app.status)
    app.job_link = data.get('job_link', app.job_link)
    app.notes = data.get('notes', app.notes)

    if data.get('date_applied'):
        app.date_applied = datetime.strptime(data.get('date_applied'), '%Y-%m-%d').date()

    db.session.commit()
    return jsonify({'message': 'Application updated'}), 200


@applications_bp.route('/applications/<int:app_id>', methods=['DELETE'])
@jwt_required()
def delete_application(app_id):
    user_id = get_jwt_identity()
    app = Application.query.filter_by(id=app_id, user_id=user_id).first()

    if not app:
        return jsonify({'error': 'Application not found'}), 404

    db.session.delete(app)
    db.session.commit()
    return jsonify({'message': 'Application deleted'}), 200