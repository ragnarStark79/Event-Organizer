from app.extensions import db
from datetime import datetime

class Ticket(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    
    event_id = db.Column(
        db.Integer,
        db.ForeignKey("event.id"),
        nullable=False
    )
    
    name = db.Column(db.String(100), nullable=False)  # VIP, Early Bird, Regular
    price = db.Column(db.Float, nullable=False)
    
    total_quantity = db.Column(db.Integer, nullable=False)
    available_quantity = db.Column(db.Integer, nullable=False)
    
    sale_start = db.Column(db.DateTime, nullable=True)
    sale_end = db.Column(db.DateTime, nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def is_available(self):
        """Check if ticket is currently available for sale"""
        now = datetime.utcnow()
        
        if self.available_quantity <= 0:
            return False
        
        if self.sale_start and now < self.sale_start:
            return False
            
        if self.sale_end and now > self.sale_end:
            return False
            
        return True
