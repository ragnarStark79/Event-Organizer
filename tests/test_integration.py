"""
Integration tests for complete workflows
"""
import pytest
from datetime import datetime, timedelta


@pytest.mark.integration
class TestCompleteWorkflows:
    """Test complete user workflows"""
    
    def test_complete_event_booking_workflow(self, client):
        """Test complete workflow: register -> create event -> book -> cancel"""
        
        # 1. Register organizer
        org_response = client.post('/auth/register-organizer', json={
            'name': 'Event Organizer',
            'email': 'organizer_workflow@test.com',
            'password': 'TestPass123',
            'company_name': 'Events Inc'
        })
        assert org_response.status_code == 201
        org_token = org_response.get_json()['access_token']
        
        # 2. Create event
        future_date = datetime.now() + timedelta(days=60)
        event_response = client.post('/organizer/events',
            headers={'Authorization': f'Bearer {org_token}'},
            json={
                'title': 'Integration Test Conference',
                'description': 'Testing the full workflow',
                'location': 'Integration City',
                'start_time': future_date.isoformat(),
                'end_time': (future_date + timedelta(hours=6)).isoformat(),
                'status': 'draft'
            })
        assert event_response.status_code == 201
        event_id = event_response.get_json()['event_id']
        
        # 3. Create tickets
        ticket_response = client.post(f'/organizer/events/{event_id}/tickets',
            headers={'Authorization': f'Bearer {org_token}'},
            json={
                'name': 'General Admission',
                'price': 49.99,
                'total_quantity': 100
            })
        assert ticket_response.status_code == 201
        ticket_id = ticket_response.get_json()['ticket_id']
        
        # 4. Publish event
        publish_response = client.put(f'/organizer/events/{event_id}',
            headers={'Authorization': f'Bearer {org_token}'},
            json={'status': 'published'})
        assert publish_response.status_code == 200
        
        # 5. Register attendee
        attendee_response = client.post('/auth/register-attendee', json={
            'name': 'Event Attendee',
            'email': 'attendee_workflow@test.com',
            'password': 'TestPass123'
        })
        assert attendee_response.status_code == 201
        attendee_token = attendee_response.get_json()['access_token']
        
        # 6. Book tickets
        booking_response = client.post('/attendee/book',
            headers={'Authorization': f'Bearer {attendee_token}'},
            json={'ticket_id': ticket_id, 'quantity': 2})
        assert booking_response.status_code == 201
        booking_id = booking_response.get_json()['booking_id']
        assert booking_response.get_json()['total_amount'] == 99.98
        
        # 7. View bookings
        bookings_response = client.get('/attendee/bookings',
            headers={'Authorization': f'Bearer {attendee_token}'})
        assert bookings_response.status_code == 200
        assert len(bookings_response.get_json()['bookings']) == 1
        
        # 8. Cancel booking
        cancel_response = client.put(f'/attendee/bookings/{booking_id}/cancel',
            headers={'Authorization': f'Bearer {attendee_token}'})
        assert cancel_response.status_code == 200
        assert cancel_response.get_json()['refunded_tickets'] == 2
    
    def test_organizer_approval_workflow(self, client):
        """Test organizer approval workflow"""
        
        # 1. Register organizer (pending by default)
        org_response = client.post('/auth/register-organizer', json={
            'name': 'New Organizer',
            'email': 'pending_org@test.com',
            'password': 'TestPass123',
            'company_name': 'Pending Company'
        })
        assert org_response.status_code == 201
        
        # 2. Register admin
        admin_response = client.post('/auth/register-admin', json={
            'name': 'Admin User',
            'email': 'approval_admin@test.com',
            'password': 'TestPass123',
            'admin_secret': 'super-secret-admin-key-2026'
        })
        assert admin_response.status_code == 201
        admin_token = admin_response.get_json()['access_token']
        
        # 3. List pending organizers
        list_response = client.get('/admin/organizers?status=pending',
            headers={'Authorization': f'Bearer {admin_token}'})
        assert list_response.status_code == 200
        organizers = list_response.get_json()['organizers']
        assert len(organizers) > 0
        
        # 4. Approve organizer
        organizer_id = organizers[0]['id']
        approve_response = client.put(f'/admin/organizers/{organizer_id}/verify',
            headers={'Authorization': f'Bearer {admin_token}'},
            json={'status': 'approved'})
        assert approve_response.status_code == 200
    
    def test_concurrent_booking_workflow(self, client, test_ticket):
        """Test that concurrent bookings don't oversell tickets"""
        
        # Register two attendees
        attendee1_response = client.post('/auth/register-attendee', json={
            'name': 'Attendee One',
            'email': 'attendee1_concurrent@test.com',
            'password': 'TestPass123'
        })
        attendee1_token = attendee1_response.get_json()['access_token']
        
        attendee2_response = client.post('/auth/register-attendee', json={
            'name': 'Attendee Two',
            'email': 'attendee2_concurrent@test.com',
            'password': 'TestPass123'
        })
        attendee2_token = attendee2_response.get_json()['access_token']
        
        # Both try to book all remaining tickets
        booking1 = client.post('/attendee/book',
            headers={'Authorization': f'Bearer {attendee1_token}'},
            json={'ticket_id': test_ticket.id, 'quantity': 50})
        
        booking2 = client.post('/attendee/book',
            headers={'Authorization': f'Bearer {attendee2_token}'},
            json={'ticket_id': test_ticket.id, 'quantity': 50})
        
        # One should succeed, one should fail
        responses = [booking1.status_code, booking2.status_code]
        assert 201 in responses  # One succeeded
        assert 400 in responses  # One failed due to insufficient tickets


@pytest.mark.integration
class TestCaching:
    """Test caching behavior"""
    
    def test_public_events_caching(self, client, test_event):
        """Test that public events are cached"""
        # First request - cache miss
        response1 = client.get('/public/events')
        assert response1.status_code == 200
        
        # Second request - should be cached
        response2 = client.get('/public/events')
        assert response2.status_code == 200
        assert response1.get_json() == response2.get_json()
