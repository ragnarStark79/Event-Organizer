from flask import Blueprint, request, jsonify
from app.extensions import db, limiter
from app.models.user import User
from app.models.organizer import Organizer
from flask_jwt_extended import create_access_token
from app.schemas.validation import UserValidator

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register-organizer", methods=["POST"])
@limiter.limit("5 per hour")
def register_organizer():
    data = request.get_json()
    
    # Validate input
    valid, error = UserValidator.validate_organizer_registration(data)
    if not valid:
        return jsonify({"error": error}), 400

    existing_user = User.query.filter_by(email=data["email"]).first()
    if existing_user:
        return jsonify({"error": "Email already registered"}), 400

    user = User(
        name=data["name"],
        email=data["email"],
        role="organizer"
    )
    user.set_password(data["password"])

    db.session.add(user)
    db.session.flush()

    organizer = Organizer(
        user_id=user.id,
        company_name=data["company_name"]
    )

    db.session.add(organizer)
    db.session.commit()

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Organizer registered successfully",
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 201


@auth_bp.route("/register-attendee", methods=["POST"])
@limiter.limit("5 per hour")
def register_attendee():
    """Register a new attendee user"""
    data = request.get_json()
    
    # Validate input
    valid, error = UserValidator.validate_registration(data)
    if not valid:
        return jsonify({"error": error}), 400

    existing_user = User.query.filter_by(email=data["email"]).first()
    if existing_user:
        return jsonify({"error": "Email already registered"}), 400

    user = User(
        name=data["name"],
        email=data["email"],
        role="attendee"
    )
    user.set_password(data["password"])

    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Attendee registered successfully",
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 201


@auth_bp.route("/register-admin", methods=["POST"])
@limiter.limit("3 per hour")
def register_admin():
    """Register admin user (in production, this would be restricted)"""
    data = request.get_json()
    
    # Validate input
    valid, error = UserValidator.validate_registration(data)
    if not valid:
        return jsonify({"error": error}), 400

    # In production, add secret key verification here
    admin_secret = data.get("admin_secret")
    if admin_secret != "super-secret-admin-key-2026":  # TODO: Move to env variable
        return jsonify({"error": "Invalid admin secret"}), 403

    existing_user = User.query.filter_by(email=data["email"]).first()
    if existing_user:
        return jsonify({"error": "Email already registered"}), 400

    user = User(
        name=data["name"],
        email=data["email"],
        role="admin"
    )
    user.set_password(data["password"])

    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Admin registered successfully",
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 201


@auth_bp.route("/login", methods=["POST"])
@limiter.limit("10 per minute")
def login():
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "Request body is required"}), 400
    
    if "email" not in data or "password" not in data:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=data["email"]).first()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if not user.check_password(data["password"]):
        return jsonify({"error": "Invalid password"}), 401

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "access_token": access_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200
