"""
Pytest fixtures and configuration
"""
import pytest
from app import create_app
from app.extensions import db
from app.models.user import User
from app.models.organizer import Organizer
from app.models.event import Event
from app.models.ticket import Ticket
from app.models.booking import Booking
from datetime import datetime, timedelta


@pytest.fixture(scope='function')
def app():
    """Create application for testing"""
    app = create_app('testing')
    
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture(scope='function')
def client(app):
    """Test client"""
    return app.test_client()


@pytest.fixture(scope='function')
def runner(app):
    """CLI runner"""
    return app.test_cli_runner()


@pytest.fixture
def organizer_user(app):
    """Create an organizer user for testing"""
    with app.app_context():
        user = User(name="Test Organizer", email="organizer@test.com", role="organizer")
        user.set_password("TestPass123")
        db.session.add(user)
        db.session.flush()
        
        organizer = Organizer(user_id=user.id, company_name="Test Company")
        organizer.verification_status = "approved"
        db.session.add(organizer)
        db.session.commit()
        
        return user


@pytest.fixture
def attendee_user(app):
    """Create an attendee user for testing"""
    with app.app_context():
        user = User(name="Test Attendee", email="attendee@test.com", role="attendee")
        user.set_password("TestPass123")
        db.session.add(user)
        db.session.commit()
        return user


@pytest.fixture
def admin_user(app):
    """Create an admin user for testing"""
    with app.app_context():
        user = User(name="Test Admin", email="admin@test.com", role="admin")
        user.set_password("TestPass123")
        db.session.add(user)
        db.session.commit()
        return user


@pytest.fixture
def test_event(app, organizer_user):
    """Create a test event"""
    with app.app_context():
        organizer = Organizer.query.filter_by(user_id=organizer_user.id).first()
        event = Event(
            organizer_id=organizer.id,
            title="Test Conference",
            description="A test conference",
            location="Test City",
            start_time=datetime.now() + timedelta(days=30),
            end_time=datetime.now() + timedelta(days=30, hours=8),
            status="published"
        )
        db.session.add(event)
        db.session.commit()
        return event


@pytest.fixture
def test_ticket(app, test_event):
    """Create a test ticket"""
    with app.app_context():
        ticket = Ticket(
            event_id=test_event.id,
            name="General Admission",
            price=99.99,
            total_quantity=100,
            available_quantity=100
        )
        db.session.add(ticket)
        db.session.commit()
        return ticket


@pytest.fixture
def auth_headers_organizer(client, organizer_user):
    """Get auth headers for organizer"""
    response = client.post('/auth/login', json={
        'email': 'organizer@test.com',
        'password': 'TestPass123'
    })
    token = response.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def auth_headers_attendee(client, attendee_user):
    """Get auth headers for attendee"""
    response = client.post('/auth/login', json={
        'email': 'attendee@test.com',
        'password': 'TestPass123'
    })
    token = response.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def auth_headers_admin(client, admin_user):
    """Get auth headers for admin"""
    response = client.post('/auth/login', json={
        'email': 'admin@test.com',
        'password': 'TestPass123'
    })
    token = response.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}
