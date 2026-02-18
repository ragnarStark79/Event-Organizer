from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.booking import Booking
from app.models.ticket import Ticket
from app.models.event import Event
from app.extensions import db
from app.schemas.validation import BookingValidator
from app.utils.email_service import email_service

attendee_bp = Blueprint("attendee", __name__)


@attendee_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def attendee_dashboard():
    """Attendee dashboard with booking stats"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "attendee":
        return jsonify({"error": "Only attendees can access this"}), 403

    total_bookings = Booking.query.filter_by(user_id=user_id).count()
    confirmed_bookings = Booking.query.filter_by(user_id=user_id, status="confirmed").count()

    return jsonify({
        "message": "Attendee dashboard",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        },
        "stats": {
            "total_bookings": total_bookings,
            "confirmed_bookings": confirmed_bookings
        }
    }), 200


@attendee_bp.route("/bookings", methods=["GET"])
@jwt_required()
def get_my_bookings():
    """Get all bookings for this attendee"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "attendee":
        return jsonify({"error": "Only attendees can access this"}), 403

    bookings = Booking.query.filter_by(user_id=user_id).all()

    booking_list = []
    for booking in bookings:
        booking_list.append({
            "id": booking.id,
            "event_id": booking.event_id,
            "event_title": booking.event.title,
            "ticket_name": booking.ticket.name,
            "quantity": booking.quantity,
            "total_amount": booking.total_amount,
            "status": booking.status,
            "created_at": booking.created_at.isoformat()
        })

    return jsonify({"bookings": booking_list}), 200


@attendee_bp.route("/book", methods=["POST"])
@jwt_required()
def book_event():
    """Book tickets for an event with concurrency control"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "attendee":
        return jsonify({"error": "Only attendees can book"}), 403

    data = request.get_json()
    
    # Validate input
    valid, error = BookingValidator.validate_create(data)
    if not valid:
        return jsonify({"error": error}), 400
    
    ticket_id = data.get("ticket_id")
    quantity = data.get("quantity", 1)

    # Use row-level locking to prevent race conditions
    ticket = Ticket.query.with_for_update().get(ticket_id)

    if not ticket:
        return jsonify({"error": "Ticket not found"}), 404

    # Check if ticket is available for sale
    if not ticket.is_available():
        return jsonify({"error": "Ticket not available for sale"}), 400

    # Check if enough tickets are available
    if ticket.available_quantity < quantity:
        return jsonify({
            "error": f"Only {ticket.available_quantity} tickets available"
        }), 400

    # Check for duplicate booking (prevent double booking)
    existing_booking = Booking.query.filter_by(
        user_id=user_id,
        event_id=ticket.event_id,
        status="confirmed"
    ).first()

    if existing_booking:
        return jsonify({"error": "You already have a confirmed booking for this event"}), 400

    # Calculate total amount
    total_amount = ticket.price * quantity

    # Atomic decrement of available quantity
    ticket.available_quantity -= quantity

    # Create booking
    booking = Booking(
        user_id=user_id,
        event_id=ticket.event_id,
        ticket_id=ticket_id,
        quantity=quantity,
        total_amount=total_amount,
        status="confirmed"
    )

    db.session.add(booking)
    db.session.commit()
    
    # Send confirmation email
    event = Event.query.get(ticket.event_id)
    email_service.send_booking_confirmation(
        user_email=user.email,
        user_name=user.name,
        event_title=event.title,
        ticket_name=ticket.name,
        quantity=quantity,
        total_amount=total_amount,
        booking_id=booking.id,
        event_date=event.start_time.strftime("%B %d, %Y at %I:%M %p")
    )

    return jsonify({
        "message": "Booking successful",
        "booking_id": booking.id,
        "total_amount": total_amount,
        "tickets_remaining": ticket.available_quantity
    }), 201


@attendee_bp.route("/bookings/<int:booking_id>/cancel", methods=["PUT"])
@jwt_required()
def cancel_booking(booking_id):
    """Cancel a booking and refund tickets"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "attendee":
        return jsonify({"error": "Only attendees can cancel bookings"}), 403

    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({"error": "Booking not found"}), 404

    # Verify ownership
    if booking.user_id != user_id:
        return jsonify({"error": "You don't own this booking"}), 403

    if booking.status == "cancelled":
        return jsonify({"error": "Booking already cancelled"}), 400

    # Refund tickets back to available quantity
    ticket = Ticket.query.with_for_update().get(booking.ticket_id)
    ticket.available_quantity += booking.quantity

    # Update booking status
    booking.status = "cancelled"

    db.session.commit()
    
    # Send cancellation email
    event = Event.query.get(booking.event_id)
    email_service.send_booking_cancellation(
        user_email=user.email,
        user_name=user.name,
        event_title=event.title,
        booking_id=booking.id,
        refund_amount=booking.total_amount
    )

    return jsonify({
        "message": "Booking cancelled successfully",
        "refunded_tickets": booking.quantity
    }), 200
