from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.organizer import Organizer
from app.models.event import Event
from app.models.ticket import Ticket
from app.extensions import db
from datetime import datetime
from app.schemas.validation import EventValidator, TicketValidator

organizer_bp = Blueprint("organizer", __name__)


@organizer_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def organizer_dashboard():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    if user.role != "organizer":
        return jsonify({"error": "Access forbidden"}), 403
    
    organizer = Organizer.query.filter_by(user_id=user_id).first()
    
    if not organizer:
        return jsonify({"error": "Organizer profile not found"}), 404
    
    # Get stats
    total_events = Event.query.filter_by(organizer_id=organizer.id).count()
    published_events = Event.query.filter_by(organizer_id=organizer.id, status="published").count()
    
    return jsonify({
        "message": "Organizer dashboard accessed",
        "organizer": {
            "id": organizer.id,
            "company_name": organizer.company_name,
            "verification_status": organizer.verification_status
        },
        "stats": {
            "total_events": total_events,
            "published_events": published_events
        }
    }), 200


@organizer_bp.route("/events", methods=["GET"])
@jwt_required()
def get_my_events():
    """Get all events created by this organizer"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "organizer":
        return jsonify({"error": "Access forbidden"}), 403

    organizer = Organizer.query.filter_by(user_id=user_id).first()

    if not organizer:
        return jsonify({"error": "Organizer profile not found"}), 404

    # Get all events for this organizer
    events = Event.query.filter_by(organizer_id=organizer.id).all()

    event_list = []
    for event in events:
        event_list.append({
            "id": event.id,
            "title": event.title,
            "description": event.description,
            "location": event.location,
            "start_time": event.start_time.isoformat(),
            "end_time": event.end_time.isoformat(),
            "status": event.status,
            "created_at": event.created_at.isoformat()
        })

    return jsonify({"events": event_list}), 200


@organizer_bp.route("/events", methods=["POST"])
@jwt_required()
def create_event():
    user_id = int(get_jwt_identity())

    user = User.query.get(user_id)

    if user.role != "organizer":
        return jsonify({"error": "Access forbidden"}), 403

    organizer = Organizer.query.filter_by(user_id=user_id).first()

    if not organizer:
        return jsonify({"error": "Organizer profile not found"}), 404

    data = request.get_json()
    
    # Validate input
    valid, error = EventValidator.validate_create(data)
    if not valid:
        return jsonify({"error": error}), 400

    event = Event(
        organizer_id=organizer.id,
        title=data["title"],
        description=data["description"],
        location=data["location"],
        start_time=datetime.fromisoformat(data["start_time"]),
        end_time=datetime.fromisoformat(data["end_time"]),
        status=data.get("status", "draft")  # Default to draft
    )

    db.session.add(event)
    db.session.commit()

    return jsonify({
        "message": "Event created successfully",
        "event_id": event.id,
        "status": event.status
    }), 201


@organizer_bp.route("/events/<int:event_id>", methods=["PUT"])
@jwt_required()
def update_event(event_id):
    """Update event details or publish/cancel event"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "organizer":
        return jsonify({"error": "Access forbidden"}), 403

    organizer = Organizer.query.filter_by(user_id=user_id).first()
    event = Event.query.get(event_id)

    if not event:
        return jsonify({"error": "Event not found"}), 404

    # Verify ownership
    if event.organizer_id != organizer.id:
        return jsonify({"error": "You don't own this event"}), 403

    data = request.get_json()
    
    status_changed = False
    old_status = event.status

    # Update fields if provided
    if "title" in data:
        event.title = data["title"]
    if "description" in data:
        event.description = data["description"]
    if "location" in data:
        event.location = data["location"]
    if "start_time" in data:
        event.start_time = datetime.fromisoformat(data["start_time"])
    if "end_time" in data:
        event.end_time = datetime.fromisoformat(data["end_time"])
    if "status" in data:
        event.status = data["status"]  # draft, published, cancelled
        status_changed = (old_status != data["status"])

    db.session.commit()
    
    # Invalidate cache if event was published or updated
    if status_changed and event.status == "published":
        from app.services.cache_service import cache_service
        if cache_service:
            cache_service.invalidate_public_events()

    return jsonify({"message": "Event updated successfully"}), 200


@organizer_bp.route("/events/<int:event_id>/tickets", methods=["POST"])
@jwt_required()
def create_ticket(event_id):
    """Create tickets for an event"""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)

        if user.role != "organizer":
            return jsonify({"error": "Access forbidden"}), 403

        organizer = Organizer.query.filter_by(user_id=user_id).first()
        event = Event.query.get(event_id)

        if not event:
            return jsonify({"error": "Event not found"}), 404

        # Verify ownership
        if event.organizer_id != organizer.id:
            return jsonify({"error": "You don't own this event"}), 403

        data = request.get_json()
        
        # Validate input
        valid, error = TicketValidator.validate_create(data)
        if not valid:
            return jsonify({"error": error}), 400

        # Parse optional datetime fields
        sale_start = None
        sale_end = None
        
        if data.get("sale_start"):
            try:
                sale_start = datetime.fromisoformat(data["sale_start"])
            except (ValueError, TypeError) as e:
                return jsonify({"error": "Invalid sale_start format"}), 400
                
        if data.get("sale_end"):
            try:
                sale_end = datetime.fromisoformat(data["sale_end"])
            except (ValueError, TypeError) as e:
                return jsonify({"error": "Invalid sale_end format"}), 400

        ticket = Ticket(
            event_id=event_id,
            name=data["name"],
            price=data["price"],
            total_quantity=data["total_quantity"],
            available_quantity=data["total_quantity"],  # Initially all available
            sale_start=sale_start,
            sale_end=sale_end
        )

        db.session.add(ticket)
        db.session.commit()
        
        # Invalidate cache for event tickets
        from app.services.cache_service import cache_service
        if cache_service:
            cache_service.invalidate_event_cache(event_id)

        return jsonify({
            "message": "Ticket created successfully",
            "ticket_id": ticket.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        # Log the actual error for debugging
        import traceback
        print(f"Error creating ticket: {str(e)}")
        print(traceback.format_exc())
        return jsonify({
            "error": "Failed to create ticket",
            "message": str(e)
        }), 500


@organizer_bp.route("/events/<int:event_id>/tickets", methods=["GET"])
@jwt_required()
def get_event_tickets(event_id):
    """Get all tickets for organizer's event"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "organizer":
        return jsonify({"error": "Access forbidden"}), 403

    organizer = Organizer.query.filter_by(user_id=user_id).first()
    event = Event.query.get(event_id)

    if not event:
        return jsonify({"error": "Event not found"}), 404

    # Verify ownership
    if event.organizer_id != organizer.id:
        return jsonify({"error": "You don't own this event"}), 403

    tickets = Ticket.query.filter_by(event_id=event_id).all()

    ticket_list = []
    for ticket in tickets:
        ticket_list.append({
            "id": ticket.id,
            "name": ticket.name,
            "price": ticket.price,
            "total_quantity": ticket.total_quantity,
            "available_quantity": ticket.available_quantity,
            "sold": ticket.total_quantity - ticket.available_quantity,
            "sale_start": ticket.sale_start.isoformat() if ticket.sale_start else None,
            "sale_end": ticket.sale_end.isoformat() if ticket.sale_end else None
        })

    return jsonify({"tickets": ticket_list}), 200
