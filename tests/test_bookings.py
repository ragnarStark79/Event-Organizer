"""
Unit tests for booking system
"""
import pytest


@pytest.mark.unit
class TestBookings:
    """Test booking endpoints"""
    
    def test_create_booking_success(self, client, auth_headers_attendee, test_ticket):
        """Test successful ticket booking"""
        response = client.post('/attendee/book',
            headers=auth_headers_attendee,
            json={
                'ticket_id': test_ticket.id,
                'quantity': 2
            })
        assert response.status_code == 201
        data = response.get_json()
        assert 'booking_id' in data
        assert data['total_amount'] == 199.98  # 2 * 99.99
    
    def test_create_booking_exceed_quantity(self, client, auth_headers_attendee, test_ticket):
        """Test booking more tickets than available"""
        response = client.post('/attendee/book',
            headers=auth_headers_attendee,
            json={
                'ticket_id': test_ticket.id,
                'quantity': 200  # More than available
            })
        assert response.status_code == 400
    
    def test_create_booking_invalid_quantity(self, client, auth_headers_attendee, test_ticket):
        """Test booking with invalid quantity"""
        response = client.post('/attendee/book',
            headers=auth_headers_attendee,
            json={
                'ticket_id': test_ticket.id,
                'quantity': 0
            })
        assert response.status_code == 400
    
    def test_list_bookings(self, client, auth_headers_attendee):
        """Test listing user's bookings"""
        response = client.get('/attendee/bookings', headers=auth_headers_attendee)
        assert response.status_code == 200
        data = response.get_json()
        assert 'bookings' in data
    
    def test_cancel_booking(self, client, auth_headers_attendee, test_ticket):
        """Test cancelling a booking"""
        # First create a booking
        booking_response = client.post('/attendee/book',
            headers=auth_headers_attendee,
            json={'ticket_id': test_ticket.id, 'quantity': 1})
        booking_id = booking_response.get_json()['booking_id']
        
        # Then cancel it
        response = client.put(f'/attendee/bookings/{booking_id}/cancel',
            headers=auth_headers_attendee)
        assert response.status_code == 200
    
    def test_attendee_dashboard(self, client, auth_headers_attendee):
        """Test attendee dashboard"""
        response = client.get('/attendee/dashboard', headers=auth_headers_attendee)
        assert response.status_code == 200
        data = response.get_json()
        assert 'stats' in data


@pytest.mark.unit
class TestTickets:
    """Test ticket management"""
    
    def test_create_ticket_success(self, client, auth_headers_organizer, test_event):
        """Test creating a ticket"""
        response = client.post(f'/organizer/events/{test_event.id}/tickets',
            headers=auth_headers_organizer,
            json={
                'name': 'VIP Pass',
                'price': 299.99,
                'total_quantity': 50
            })
        assert response.status_code == 201
        data = response.get_json()
        assert 'ticket_id' in data
    
    def test_create_ticket_invalid_price(self, client, auth_headers_organizer, test_event):
        """Test creating ticket with invalid price"""
        response = client.post(f'/organizer/events/{test_event.id}/tickets',
            headers=auth_headers_organizer,
            json={
                'name': 'Invalid Ticket',
                'price': -10,  # Negative price
                'total_quantity': 50
            })
        assert response.status_code == 400
    
    def test_get_event_tickets(self, client, test_event, test_ticket):
        """Test getting event tickets"""
        response = client.get(f'/public/events/{test_event.id}/tickets')
        assert response.status_code == 200
        data = response.get_json()
        assert 'tickets' in data
        assert len(data['tickets']) > 0
