"""
Unit tests for admin endpoints
"""
import pytest


@pytest.mark.unit
class TestAdmin:
    """Test admin endpoints"""
    
    def test_admin_dashboard(self, client, auth_headers_admin):
        """Test admin dashboard"""
        response = client.get('/admin/dashboard', headers=auth_headers_admin)
        assert response.status_code == 200
        data = response.get_json()
        assert 'stats' in data
    
    def test_admin_dashboard_unauthorized(self, client, auth_headers_attendee):
        """Test admin dashboard with non-admin user"""
        response = client.get('/admin/dashboard', headers=auth_headers_attendee)
        assert response.status_code == 403
    
    def test_list_organizers(self, client, auth_headers_admin):
        """Test listing all organizers"""
        response = client.get('/admin/organizers', headers=auth_headers_admin)
        assert response.status_code == 200
        data = response.get_json()
        assert 'organizers' in data
    
    def test_verify_organizer(self, client, auth_headers_admin, organizer_user):
        """Test verifying an organizer"""
        from app.models.organizer import Organizer
        from app import create_app
        from app.extensions import db
        
        app = create_app('testing')
        with app.app_context():
            organizer = Organizer.query.filter_by(user_id=organizer_user.id).first()
            
            response = client.put(f'/admin/organizers/{organizer.id}/verify',
                headers=auth_headers_admin,
                json={'status': 'approved'})
            assert response.status_code == 200
    
    def test_list_all_events(self, client, auth_headers_admin, test_event):
        """Test listing all events as admin"""
        response = client.get('/admin/events', headers=auth_headers_admin)
        assert response.status_code == 200
        data = response.get_json()
        assert 'events' in data
    
    def test_list_users(self, client, auth_headers_admin):
        """Test listing all users"""
        response = client.get('/admin/users', headers=auth_headers_admin)
        assert response.status_code == 200
        data = response.get_json()
        assert 'users' in data
    
    def test_analytics(self, client, auth_headers_admin):
        """Test analytics endpoint"""
        response = client.get('/admin/analytics', headers=auth_headers_admin)
        assert response.status_code == 200
        data = response.get_json()
        assert 'top_events' in data
        assert 'top_organizers' in data
