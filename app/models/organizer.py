from app.extensions import db

class Organizer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    company_name = db.Column(db.String(150), nullable=False)
    verification_status = db.Column(db.String(50), default="pending")
    
    events = db.relationship("Event", backref="organizer", lazy=True)
