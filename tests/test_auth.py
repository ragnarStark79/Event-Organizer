"""
Unit tests for authentication endpoints
"""
import pytest


@pytest.mark.unit
class TestAuthentication:
    """Test authentication endpoints"""
    
    def test_register_organizer_success(self, client):
        """Test successful organizer registration"""
        response = client.post('/auth/register-organizer', json={
            'name': 'John Doe',
            'email': 'john@test.com',
            'password': 'TestPass123',
            'company_name': 'Test Company'
        })
        assert response.status_code == 201
        data = response.get_json()
        assert 'access_token' in data
        assert data['user']['role'] == 'organizer'
    
    def test_register_organizer_duplicate_email(self, client, organizer_user):
        """Test organizer registration with duplicate email"""
        response = client.post('/auth/register-organizer', json={
            'name': 'Jane Doe',
            'email': 'organizer@test.com',
            'password': 'TestPass123',
            'company_name': 'Another Company'
        })
        assert response.status_code == 400
        assert 'already registered' in response.get_json()['error'].lower()
    
    def test_register_organizer_invalid_email(self, client):
        """Test organizer registration with invalid email"""
        response = client.post('/auth/register-organizer', json={
            'name': 'John Doe',
            'email': 'invalid-email',
            'password': 'TestPass123',
            'company_name': 'Test Company'
        })
        assert response.status_code == 400
    
    def test_register_organizer_weak_password(self, client):
        """Test organizer registration with weak password"""
        response = client.post('/auth/register-organizer', json={
            'name': 'John Doe',
            'email': 'john@test.com',
            'password': 'weak',
            'company_name': 'Test Company'
        })
        assert response.status_code == 400
    
    def test_register_attendee_success(self, client):
        """Test successful attendee registration"""
        response = client.post('/auth/register-attendee', json={
            'name': 'Jane Smith',
            'email': 'jane@test.com',
            'password': 'TestPass123'
        })
        assert response.status_code == 201
        data = response.get_json()
        assert 'access_token' in data
        assert data['user']['role'] == 'attendee'
    
    def test_login_success(self, client, organizer_user):
        """Test successful login"""
        response = client.post('/auth/login', json={
            'email': 'organizer@test.com',
            'password': 'TestPass123'
        })
        assert response.status_code == 200
        data = response.get_json()
        assert 'access_token' in data
    
    def test_login_wrong_password(self, client, organizer_user):
        """Test login with wrong password"""
        response = client.post('/auth/login', json={
            'email': 'organizer@test.com',
            'password': 'WrongPassword'
        })
        assert response.status_code == 401
    
    def test_login_nonexistent_user(self, client):
        """Test login with non-existent user"""
        response = client.post('/auth/login', json={
            'email': 'nonexistent@test.com',
            'password': 'TestPass123'
        })
        assert response.status_code == 404
    
    def test_register_admin_success(self, client):
        """Test admin registration with correct secret"""
        response = client.post('/auth/register-admin', json={
            'name': 'Admin User',
            'email': 'newadmin@test.com',
            'password': 'TestPass123',
            'admin_secret': 'super-secret-admin-key-2026'
        })
        assert response.status_code == 201
        data = response.get_json()
        assert data['user']['role'] == 'admin'
    
    def test_register_admin_wrong_secret(self, client):
        """Test admin registration with wrong secret"""
        response = client.post('/auth/register-admin', json={
            'name': 'Admin User',
            'email': 'admin@test.com',
            'password': 'TestPass123',
            'admin_secret': 'wrong-secret'
        })
        assert response.status_code == 403