"""
Unit tests for event management
"""
import pytest
from datetime import datetime, timedelta


@pytest.mark.unit
class TestEvents:
    """Test event management endpoints"""
    
    def test_create_event_success(self, client, auth_headers_organizer):
        """Test successful event creation"""
        future_date = datetime.now() + timedelta(days=30)
        response = client.post('/organizer/events', 
            headers=auth_headers_organizer,
            json={
                'title': 'Tech Summit 2026',
                'description': 'Annual technology summit',
                'location': 'San Francisco, CA',
                'start_time': future_date.isoformat(),
                'end_time': (future_date + timedelta(hours=8)).isoformat(),
                'status': 'draft'
            })
        assert response.status_code == 201
        data = response.get_json()
        assert 'event_id' in data
    
    def test_create_event_past_date(self, client, auth_headers_organizer):
        """Test event creation with past date"""
        past_date = datetime.now() - timedelta(days=1)
        response = client.post('/organizer/events',
            headers=auth_headers_organizer,
            json={
                'title': 'Past Event',
                'description': 'This should fail',
                'location': 'Nowhere',
                'start_time': past_date.isoformat(),
                'end_time': (past_date + timedelta(hours=2)).isoformat()
            })
        assert response.status_code == 400
    
    def test_create_event_invalid_title(self, client, auth_headers_organizer):
        """Test event creation with invalid title"""
        future_date = datetime.now() + timedelta(days=30)
        response = client.post('/organizer/events',
            headers=auth_headers_organizer,
            json={
                'title': 'AB',  # Too short
                'description': 'Valid description',
                'location': 'Valid location',
                'start_time': future_date.isoformat(),
                'end_time': (future_date + timedelta(hours=2)).isoformat()
            })
        assert response.status_code == 400
    
    def test_list_my_events(self, client, auth_headers_organizer, test_event):
        """Test listing organizer's events"""
        response = client.get('/organizer/events', headers=auth_headers_organizer)
        assert response.status_code == 200
        data = response.get_json()
        assert 'events' in data
        assert len(data['events']) > 0
    
    def test_update_event_success(self, client, auth_headers_organizer, test_event):
        """Test updating event"""
        response = client.put(f'/organizer/events/{test_event.id}',
            headers=auth_headers_organizer,
            json={'title': 'Updated Title'})
        assert response.status_code == 200
    
    def test_update_event_unauthorized(self, client, auth_headers_attendee, test_event):
        """Test updating event as non-organizer"""
        response = client.put(f'/organizer/events/{test_event.id}',
            headers=auth_headers_attendee,
            json={'title': 'Hacked Title'})
        assert response.status_code == 403
    
    def test_publish_event(self, client, auth_headers_organizer, test_event):
        """Test publishing an event"""
        response = client.put(f'/organizer/events/{test_event.id}',
            headers=auth_headers_organizer,
            json={'status': 'published'})
        assert response.status_code == 200


@pytest.mark.unit
class TestPublicEvents:
    """Test public event endpoints"""
    
    def test_list_public_events(self, client, test_event):
        """Test listing published events"""
        response = client.get('/public/events?page=1&per_page=10')
        assert response.status_code == 200
        data = response.get_json()
        assert 'events' in data
        assert 'total' in data
    
    def test_get_event_details(self, client, test_event):
        """Test getting event details"""
        response = client.get(f'/public/events/{test_event.id}')
        assert response.status_code == 200
        data = response.get_json()
        assert data['id'] == test_event.id
    
    def test_search_events_by_location(self, client, test_event):
        """Test searching events by location"""
        response = client.get('/public/events/search?location=Test')
        assert response.status_code == 200
        data = response.get_json()
        assert 'events' in data
    
    def test_get_nonexistent_event(self, client):
        """Test getting non-existent event"""
        response = client.get('/public/events/99999')
        assert response.status_code == 404
