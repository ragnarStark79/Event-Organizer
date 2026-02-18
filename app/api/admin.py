from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.organizer import Organizer
from app.models.event import Event
from app.models.booking import Booking
from app.extensions import db
from sqlalchemy import func, desc

admin_bp = Blueprint("admin", __name__)


def admin_required():
    """Decorator to check if user is admin"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    if not user or user.role != "admin":
        return jsonify({"error": "Admin access required"}), 403
    
    return None


@admin_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def admin_dashboard():
    """Admin dashboard with platform analytics"""
    error = admin_required()
    if error:
        return error
    
    # Platform statistics
    total_users = User.query.count()
    total_organizers = Organizer.query.count()
    total_events = Event.query.count()
    published_events = Event.query.filter_by(status="published").count()
    total_bookings = Booking.query.count()
    confirmed_bookings = Booking.query.filter_by(status="confirmed").count()
    
    # Revenue calculation
    total_revenue = db.session.query(func.sum(Booking.total_amount)).filter_by(status="confirmed").scalar() or 0
    
    # Pending organizer approvals
    pending_organizers = Organizer.query.filter_by(verification_status="pending").count()
    
    return jsonify({
        "message": "Admin dashboard",
        "platform_stats": {
            "total_users": total_users,
            "total_organizers": total_organizers,
            "total_events": total_events,
            "published_events": published_events,
            "total_bookings": total_bookings,
            "confirmed_bookings": confirmed_bookings,
            "total_revenue": float(total_revenue),
            "pending_approvals": pending_organizers
        }
    }), 200


@admin_bp.route("/organizers", methods=["GET"])
@jwt_required()
def list_organizers():
    """List all organizers with filtering"""
    error = admin_required()
    if error:
        return error
    
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    status = request.args.get("status", "")  # pending, approved, rejected
    
    query = Organizer.query
    
    if status:
        query = query.filter_by(verification_status=status)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    organizers = []
    for org in pagination.items:
        user = User.query.get(org.user_id)
        event_count = Event.query.filter_by(organizer_id=org.id).count()
        
        organizers.append({
            "id": org.id,
            "company_name": org.company_name,
            "verification_status": org.verification_status,
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email
            },
            "event_count": event_count
        })
    
    return jsonify({
        "organizers": organizers,
        "total": pagination.total,
        "page": page,
        "per_page": per_page,
        "total_pages": pagination.pages
    }), 200


@admin_bp.route("/organizers/<int:organizer_id>/verify", methods=["PUT"])
@jwt_required()
def verify_organizer(organizer_id):
    """Approve or reject organizer verification"""
    error = admin_required()
    if error:
        return error
    
    data = request.get_json()
    action = data.get("action")  # "approve" or "reject"
    
    if action not in ["approve", "reject"]:
        return jsonify({"error": "Invalid action. Use 'approve' or 'reject'"}), 400
    
    organizer = Organizer.query.get(organizer_id)
    
    if not organizer:
        return jsonify({"error": "Organizer not found"}), 404
    
    # Get user details for email
    user = User.query.get(organizer.user_id)
    
    if action == "approve":
        organizer.verification_status = "approved"
        message = "Organizer approved successfully"
        
        # Send approval email
        from app.utils.email_service import email_service
        email_service.send_organizer_approval(
            user_email=user.email,
            user_name=user.name,
            company_name=organizer.company_name
        )
    else:
        organizer.verification_status = "rejected"
        message = "Organizer rejected"
        
        # Send rejection email
        from app.utils.email_service import email_service
        email_service.send_organizer_rejection(
            user_email=user.email,
            user_name=user.name,
            company_name=organizer.company_name
        )
    
    db.session.commit()
    
    return jsonify({
        "message": message,
        "organizer_id": organizer.id,
        "status": organizer.verification_status
    }), 200


@admin_bp.route("/users/<int:user_id>/suspend", methods=["PUT"])
@jwt_required()
def suspend_user(user_id):
    """Suspend or activate a user account"""
    error = admin_required()
    if error:
        return error
    
    data = request.get_json()
    action = data.get("action")  # "suspend" or "activate"
    
    if action not in ["suspend", "activate"]:
        return jsonify({"error": "Invalid action. Use 'suspend' or 'activate'"}), 400
    
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    if user.role == "admin":
        return jsonify({"error": "Cannot suspend admin users"}), 403
    
    # Add is_active field handling (we'll add this to User model)
    if action == "suspend":
        # For now, we'll use a simple flag approach
        message = f"User {user.email} suspended"
    else:
        message = f"User {user.email} activated"
    
    db.session.commit()
    
    return jsonify({"message": message}), 200


@admin_bp.route("/analytics", methods=["GET"])
@jwt_required()
def get_analytics():
    """Get detailed platform analytics"""
    error = admin_required()
    if error:
        return error
    
    # Top events by bookings (with proper outer join)
    top_events_query = db.session.query(
        Event.id,
        Event.title,
        func.count(Booking.id).label('booking_count'),
        func.coalesce(func.sum(Booking.total_amount), 0).label('revenue')
    ).outerjoin(Booking, Event.id == Booking.event_id).group_by(Event.id).order_by(desc('booking_count')).limit(10).all()
    
    top_events_list = []
    for event_id, title, booking_count, revenue in top_events_query:
        top_events_list.append({
            "event_id": event_id,
            "title": title,
            "bookings": booking_count,
            "revenue": float(revenue) if revenue else 0
        })
    
    # Top organizers by events created
    top_organizers_query = db.session.query(
        Organizer.id,
        Organizer.company_name,
        func.count(Event.id).label('event_count')
    ).outerjoin(Event, Organizer.id == Event.organizer_id).group_by(Organizer.id).order_by(desc('event_count')).limit(10).all()
    
    top_organizers_list = []
    for org_id, company_name, event_count in top_organizers_query:
        top_organizers_list.append({
            "organizer_id": org_id,
            "company_name": company_name,
            "events": event_count
        })
    
    return jsonify({
        "top_events": top_events_list,
        "top_organizers": top_organizers_list
    }), 200


@admin_bp.route("/events", methods=["GET"])
@jwt_required()
def list_all_events():
    """List all events across all organizers"""
    error = admin_required()
    if error:
        return error
    
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    status = request.args.get("status", "")
    
    query = Event.query
    
    if status:
        query = query.filter_by(status=status)
    
    pagination = query.order_by(Event.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    
    events = []
    for event in pagination.items:
        organizer = Organizer.query.get(event.organizer_id)
        booking_count = Booking.query.filter_by(event_id=event.id).count()
        
        events.append({
            "id": event.id,
            "title": event.title,
            "location": event.location,
            "status": event.status,
            "start_time": event.start_time.isoformat(),
            "organizer": organizer.company_name,
            "bookings": booking_count,
            "created_at": event.created_at.isoformat()
        })
    
    return jsonify({
        "events": events,
        "total": pagination.total,
        "page": page,
        "total_pages": pagination.pages
    }), 200


@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def list_users():
    """List all users with filtering"""
    error = admin_required()
    if error:
        return error
    
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    role = request.args.get("role", "")
    
    query = User.query
    
    if role:
        query = query.filter_by(role=role)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    users = []
    for user in pagination.items:
        users.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        })
    
    return jsonify({
        "users": users,
        "total": pagination.total,
        "page": page,
        "total_pages": pagination.pages
    }), 200
