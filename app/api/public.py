from flask import Blueprint, request, jsonify
from app.models.event import Event
from app.models.ticket import Ticket
from sqlalchemy import or_
from datetime import datetime

public_bp = Blueprint("public", __name__)


@public_bp.route("/events", methods=["GET"])
def list_events():
    """Public endpoint to list all published events with pagination and caching"""
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    
    # Try to get from cache
    from app.services.cache_service import cache_service
    if cache_service:
        cached_data = cache_service.get_public_events(page, per_page)
        if cached_data:
            return jsonify(cached_data), 200
    
    # Only show published events
    query = Event.query.filter_by(status="published")
    
    # Pagination
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    events = []
    for event in pagination.items:
        events.append({
            "id": event.id,
            "title": event.title,
            "description": event.description,
            "location": event.location,
            "start_time": event.start_time.isoformat(),
            "end_time": event.end_time.isoformat(),
            "status": event.status
        })
    
    response_data = {
        "events": events,
        "total": pagination.total,
        "page": page,
        "per_page": per_page,
        "total_pages": pagination.pages
    }
    
    # Cache the response
    if cache_service:
        cache_service.set_public_events(page, per_page, response_data)
    
    return jsonify(response_data), 200


@public_bp.route("/events/<int:event_id>", methods=["GET"])
def get_event(event_id):
    """Get single event details"""
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({"error": "Event not found"}), 404
    
    if event.status != "published":
        return jsonify({"error": "Event not available"}), 403
    
    return jsonify({
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "location": event.location,
        "start_time": event.start_time.isoformat(),
        "end_time": event.end_time.isoformat(),
        "status": event.status,
        "organizer_id": event.organizer_id
    }), 200


@public_bp.route("/events/search", methods=["GET"])
def search_events():
    """Search and filter events by location, date, title"""
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    
    # Search parameters
    location = request.args.get("location", "")
    title = request.args.get("title", "")
    start_date = request.args.get("start_date", "")
    
    # Base query - only published events
    query = Event.query.filter_by(status="published")
    
    # Apply filters
    if location:
        query = query.filter(Event.location.ilike(f"%{location}%"))
    
    if title:
        query = query.filter(Event.title.ilike(f"%{title}%"))
    
    if start_date:
        try:
            date_obj = datetime.fromisoformat(start_date)
            query = query.filter(Event.start_time >= date_obj)
        except ValueError:
            return jsonify({"error": "Invalid date format"}), 400
    
    # Pagination
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    events = []
    for event in pagination.items:
        events.append({
            "id": event.id,
            "title": event.title,
            "description": event.description,
            "location": event.location,
            "start_time": event.start_time.isoformat(),
            "end_time": event.end_time.isoformat()
        })
    
    return jsonify({
        "events": events,
        "total": pagination.total,
        "page": page,
        "per_page": per_page,
        "total_pages": pagination.pages,
        "filters_applied": {
            "location": location,
            "title": title,
            "start_date": start_date
        }
    }), 200


@public_bp.route("/events/<int:event_id>/tickets", methods=["GET"])
def get_event_tickets(event_id):
    """Get available tickets for an event with caching"""
    # Try to get from cache
    from app.services.cache_service import cache_service
    if cache_service:
        cached_tickets = cache_service.get_event_tickets(event_id)
        if cached_tickets:
            return jsonify(cached_tickets), 200
    
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({"error": "Event not found"}), 404
    
    if event.status != "published":
        return jsonify({"error": "Event not available"}), 403
    
    tickets = Ticket.query.filter_by(event_id=event_id).all()
    
    ticket_list = []
    for ticket in tickets:
        ticket_list.append({
            "id": ticket.id,
            "name": ticket.name,
            "price": ticket.price,
            "available_quantity": ticket.available_quantity,
            "total_quantity": ticket.total_quantity,
            "is_available": ticket.is_available(),
            "sale_start": ticket.sale_start.isoformat() if ticket.sale_start else None,
            "sale_end": ticket.sale_end.isoformat() if ticket.sale_end else None
        })
    
    response_data = {
        "event_id": event_id,
        "event_title": event.title,
        "tickets": ticket_list
    }
    
    # Cache the response (shorter TTL for ticket availability)
    if cache_service:
        cache_service.set_event_tickets(event_id, response_data, ttl=60)
    
    return jsonify(response_data), 200
