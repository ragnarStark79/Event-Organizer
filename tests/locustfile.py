"""
Load testing with Locust
Run with: locust -f tests/locustfile.py --host=http://localhost:5001
"""
from locust import HttpUser, task, between
import random


class EventPlatformUser(HttpUser):
    """Simulated user for load testing"""
    wait_time = between(1, 3)
    
    def on_start(self):
        """Register and login on start"""
        timestamp = random.randint(100000, 999999)
        
        # Register as attendee
        response = self.client.post("/auth/register-attendee", json={
            "name": f"Load Test User {timestamp}",
            "email": f"loadtest_{timestamp}@test.com",
            "password": "TestPass123"
        })
        
        if response.status_code == 201:
            self.token = response.json()["access_token"]
        else:
            # Login if already registered
            response = self.client.post("/auth/login", json={
                "email": f"loadtest_{timestamp}@test.com",
                "password": "TestPass123"
            })
            self.token = response.json().get("access_token", "")
    
    @task(5)
    def view_events(self):
        """View public events list"""
        self.client.get("/public/events?page=1&per_page=10")
    
    @task(3)
    def search_events(self):
        """Search events"""
        locations = ["San Francisco", "New York", "London", "Tokyo"]
        location = random.choice(locations)
        self.client.get(f"/public/events/search?location={location}")
    
    @task(2)
    def view_event_details(self):
        """View single event details"""
        event_id = random.randint(1, 10)
        self.client.get(f"/public/events/{event_id}")
    
    @task(2)
    def view_tickets(self):
        """View event tickets"""
        event_id = random.randint(1, 10)
        self.client.get(f"/public/events/{event_id}/tickets")
    
    @task(1)
    def attendee_dashboard(self):
        """View attendee dashboard"""
        if hasattr(self, 'token'):
            self.client.get("/attendee/dashboard", 
                headers={"Authorization": f"Bearer {self.token}"})
    
    @task(1)
    def book_ticket(self):
        """Attempt to book a ticket"""
        if hasattr(self, 'token'):
            self.client.post("/attendee/book",
                headers={"Authorization": f"Bearer {self.token}"},
                json={"ticket_id": random.randint(1, 5), "quantity": 1})


class OrganizerUser(HttpUser):
    """Simulated organizer for load testing"""
    wait_time = between(2, 5)
    
    def on_start(self):
        """Register and login as organizer"""
        timestamp = random.randint(100000, 999999)
        
        response = self.client.post("/auth/register-organizer", json={
            "name": f"Load Test Organizer {timestamp}",
            "email": f"organizer_{timestamp}@test.com",
            "password": "TestPass123",
            "company_name": f"Company {timestamp}"
        })
        
        if response.status_code == 201:
            self.token = response.json()["access_token"]
        else:
            response = self.client.post("/auth/login", json={
                "email": f"organizer_{timestamp}@test.com",
                "password": "TestPass123"
            })
            self.token = response.json().get("access_token", "")
    
    @task(3)
    def view_dashboard(self):
        """View organizer dashboard"""
        if hasattr(self, 'token'):
            self.client.get("/organizer/dashboard",
                headers={"Authorization": f"Bearer {self.token}"})
    
    @task(2)
    def view_my_events(self):
        """View my events"""
        if hasattr(self, 'token'):
            self.client.get("/organizer/events",
                headers={"Authorization": f"Bearer {self.token}"})
