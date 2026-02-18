"""
Input validation schemas and utilities
"""
from flask import jsonify
from functools import wraps
import re
from datetime import datetime


def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def validate_password(password):
    """Validate password strength"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    if not re.search(r'[A-Za-z]', password):
        return False, "Password must contain at least one letter"
    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one number"
    return True, "Valid"


def validate_datetime(datetime_str):
    """Validate ISO datetime format"""
    try:
        datetime.fromisoformat(datetime_str)
        return True
    except (ValueError, TypeError):
        return False


def validate_required_fields(data, required_fields):
    """Check if all required fields are present"""
    missing_fields = [field for field in required_fields if field not in data or not data[field]]
    if missing_fields:
        return False, f"Missing required fields: {', '.join(missing_fields)}"
    return True, None


def validate_json(required_fields=None):
    """Decorator to validate JSON request data"""
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            from flask import request
            
            if not request.is_json:
                return jsonify({"error": "Content-Type must be application/json"}), 400
            
            data = request.get_json()
            
            if data is None:
                return jsonify({"error": "Invalid JSON"}), 400
            
            if required_fields:
                valid, error = validate_required_fields(data, required_fields)
                if not valid:
                    return jsonify({"error": error}), 400
            
            return f(*args, **kwargs)
        return wrapper
    return decorator


class EventValidator:
    """Validation logic for event creation/update"""
    
    @staticmethod
    def validate_create(data):
        """Validate event creation data"""
        errors = []
        
        # Required fields
        required = ['title', 'description', 'location', 'start_time', 'end_time']
        valid, error = validate_required_fields(data, required)
        if not valid:
            return False, error
        
        # Title length
        if len(data['title']) < 3 or len(data['title']) > 200:
            errors.append("Title must be between 3 and 200 characters")
        
        # Description length
        if len(data['description']) < 10:
            errors.append("Description must be at least 10 characters")
        
        # Datetime validation
        if not validate_datetime(data['start_time']):
            errors.append("Invalid start_time format. Use ISO format (YYYY-MM-DDTHH:MM:SS)")
        
        if not validate_datetime(data['end_time']):
            errors.append("Invalid end_time format. Use ISO format (YYYY-MM-DDTHH:MM:SS)")
        
        # Check start < end
        try:
            start = datetime.fromisoformat(data['start_time'])
            end = datetime.fromisoformat(data['end_time'])
            
            if start >= end:
                errors.append("End time must be after start time")
            
            if start < datetime.utcnow():
                errors.append("Start time cannot be in the past")
        except:
            pass  # Already caught by datetime validation
        
        if errors:
            return False, "; ".join(errors)
        
        return True, None


class TicketValidator:
    """Validation logic for ticket creation"""
    
    @staticmethod
    def validate_create(data):
        """Validate ticket creation data"""
        errors = []
        
        # Required fields
        required = ['name', 'price', 'total_quantity']
        valid, error = validate_required_fields(data, required)
        if not valid:
            return False, error
        
        # Price validation
        try:
            price = float(data['price'])
            if price < 0:
                errors.append("Price cannot be negative")
            if price > 999999:
                errors.append("Price exceeds maximum allowed value")
        except (ValueError, TypeError):
            errors.append("Invalid price format")
        
        # Quantity validation
        try:
            quantity = int(data['total_quantity'])
            if quantity < 1:
                errors.append("Total quantity must be at least 1")
            if quantity > 100000:
                errors.append("Total quantity exceeds maximum allowed (100,000)")
        except (ValueError, TypeError):
            errors.append("Invalid total_quantity format")
        
        # Sale window validation
        if 'sale_start' in data and data['sale_start']:
            if not validate_datetime(data['sale_start']):
                errors.append("Invalid sale_start format")
        
        if 'sale_end' in data and data['sale_end']:
            if not validate_datetime(data['sale_end']):
                errors.append("Invalid sale_end format")
        
        if errors:
            return False, "; ".join(errors)
        
        return True, None


class BookingValidator:
    """Validation logic for bookings"""
    
    @staticmethod
    def validate_create(data):
        """Validate booking creation data"""
        errors = []
        
        # Required fields
        if 'ticket_id' not in data:
            errors.append("ticket_id is required")
        
        # Quantity validation
        quantity = data.get('quantity', 1)
        try:
            quantity = int(quantity)
            if quantity < 1:
                errors.append("Quantity must be at least 1")
            if quantity > 10:
                errors.append("Cannot book more than 10 tickets at once")
        except (ValueError, TypeError):
            errors.append("Invalid quantity format")
        
        if errors:
            return False, "; ".join(errors)
        
        return True, None


class UserValidator:
    """Validation logic for user registration"""
    
    @staticmethod
    def validate_registration(data):
        """Validate user registration data"""
        errors = []
        
        # Required fields
        required = ['name', 'email', 'password']
        valid, error = validate_required_fields(data, required)
        if not valid:
            return False, error
        
        # Name validation
        if len(data['name']) < 2 or len(data['name']) > 120:
            errors.append("Name must be between 2 and 120 characters")
        
        # Email validation
        if not validate_email(data['email']):
            errors.append("Invalid email format")
        
        # Password validation
        valid_pwd, pwd_error = validate_password(data['password'])
        if not valid_pwd:
            errors.append(pwd_error)
        
        if errors:
            return False, "; ".join(errors)
        
        return True, None
    
    @staticmethod
    def validate_organizer_registration(data):
        """Validate organizer registration"""
        # First validate basic user fields
        valid, error = UserValidator.validate_registration(data)
        if not valid:
            return False, error
        
        # Check company_name
        if 'company_name' not in data or not data['company_name']:
            return False, "company_name is required"
        
        if len(data['company_name']) < 2:
            return False, "Company name must be at least 2 characters"
        
        return True, None
