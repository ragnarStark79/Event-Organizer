"""
Email notification service
Supports multiple email templates and async sending
"""
from typing import Dict, Optional
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime


class EmailService:
    """Email service for sending notifications"""
    
    def __init__(self, smtp_server: str = "smtp.gmail.com", smtp_port: int = 587, 
                 smtp_user: str = None, smtp_password: str = None):
        self.smtp_server = smtp_server
        self.smtp_port = smtp_port
        self.smtp_user = smtp_user or "noreply@eventplatform.com"
        self.smtp_password = smtp_password
        self.enabled = bool(smtp_password)  # Only enable if credentials provided
    
    def send_email(self, to_email: str, subject: str, html_body: str, text_body: str = None):
        """Send an email"""
        if not self.enabled:
            # In development, just log the email
            print(f"\n{'='*60}")
            print(f"📧 EMAIL NOTIFICATION (Development Mode)")
            print(f"{'='*60}")
            print(f"To: {to_email}")
            print(f"Subject: {subject}")
            print(f"{'='*60}")
            print(text_body or html_body)
            print(f"{'='*60}\n")
            return True
        
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['From'] = self.smtp_user
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Add text and HTML parts
            if text_body:
                part1 = MIMEText(text_body, 'plain')
                msg.attach(part1)
            
            part2 = MIMEText(html_body, 'html')
            msg.attach(part2)
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_user, self.smtp_password)
                server.send_message(msg)
            
            return True
        except Exception as e:
            print(f"Email sending failed: {str(e)}")
            return False
    
    def send_booking_confirmation(self, user_email: str, user_name: str, 
                                  event_title: str, ticket_name: str, 
                                  quantity: int, total_amount: float, 
                                  booking_id: int, event_date: str):
        """Send booking confirmation email"""
        subject = f"Booking Confirmed - {event_title}"
        
        text_body = f"""
Hello {user_name},

Your booking has been confirmed!

Event: {event_title}
Ticket Type: {ticket_name}
Quantity: {quantity}
Total Amount: ${total_amount:.2f}
Booking ID: #{booking_id}
Event Date: {event_date}

Thank you for booking with us!

Best regards,
Event Platform Team
        """
        
        html_body = f"""
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #4CAF50;">🎉 Booking Confirmed!</h2>
        <p>Hello <strong>{user_name}</strong>,</p>
        <p>Your booking has been confirmed successfully!</p>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #333;">Booking Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 8px 0;"><strong>Event:</strong></td>
                    <td style="padding: 8px 0;">{event_title}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Ticket Type:</strong></td>
                    <td style="padding: 8px 0;">{ticket_name}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Quantity:</strong></td>
                    <td style="padding: 8px 0;">{quantity}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Total Amount:</strong></td>
                    <td style="padding: 8px 0; color: #4CAF50; font-size: 18px;"><strong>${total_amount:.2f}</strong></td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Booking ID:</strong></td>
                    <td style="padding: 8px 0;">#{booking_id}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Event Date:</strong></td>
                    <td style="padding: 8px 0;">{event_date}</td>
                </tr>
            </table>
        </div>
        
        <p>We look forward to seeing you at the event!</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            This is an automated email. Please do not reply to this message.<br>
            © 2026 Event Platform. All rights reserved.
        </p>
    </div>
</body>
</html>
        """
        
        return self.send_email(user_email, subject, html_body, text_body)
    
    def send_booking_cancellation(self, user_email: str, user_name: str, 
                                  event_title: str, booking_id: int, 
                                  refund_amount: float):
        """Send booking cancellation email"""
        subject = f"Booking Cancelled - {event_title}"
        
        text_body = f"""
Hello {user_name},

Your booking has been cancelled.

Event: {event_title}
Booking ID: #{booking_id}
Refund Amount: ${refund_amount:.2f}

If you did not request this cancellation, please contact support immediately.

Best regards,
Event Platform Team
        """
        
        html_body = f"""
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #f44336;">Booking Cancelled</h2>
        <p>Hello <strong>{user_name}</strong>,</p>
        <p>Your booking has been cancelled successfully.</p>
        
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <h3 style="margin-top: 0; color: #856404;">Cancellation Details</h3>
            <p><strong>Event:</strong> {event_title}</p>
            <p><strong>Booking ID:</strong> #{booking_id}</p>
            <p><strong>Refund Amount:</strong> <span style="color: #28a745; font-size: 18px;">${refund_amount:.2f}</span></p>
        </div>
        
        <p>If you did not request this cancellation, please contact our support team immediately.</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            © 2026 Event Platform. All rights reserved.
        </p>
    </div>
</body>
</html>
        """
        
        return self.send_email(user_email, subject, html_body, text_body)
    
    def send_organizer_approval(self, user_email: str, user_name: str, company_name: str):
        """Send organizer approval notification"""
        subject = "Your Organizer Account Has Been Approved!"
        
        text_body = f"""
Hello {user_name},

Great news! Your organizer account for {company_name} has been approved.

You can now:
- Create and publish events
- Manage tickets and pricing
- Track bookings and revenue
- Access organizer dashboard

Start creating your first event now!

Best regards,
Event Platform Team
        """
        
        html_body = f"""
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #4CAF50;">🎉 Account Approved!</h2>
        <p>Hello <strong>{user_name}</strong>,</p>
        <p>Great news! Your organizer account for <strong>{company_name}</strong> has been approved.</p>
        
        <div style="background-color: #e8f5e9; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #4CAF50;">
            <h3 style="margin-top: 0; color: #2e7d32;">You Can Now:</h3>
            <ul style="margin: 10px 0;">
                <li>Create and publish events</li>
                <li>Manage tickets and pricing tiers</li>
                <li>Track bookings and revenue</li>
                <li>Access your organizer dashboard</li>
            </ul>
        </div>
        
        <p>Start creating your first event now and reach thousands of attendees!</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            © 2026 Event Platform. All rights reserved.
        </p>
    </div>
</body>
</html>
        """
        
        return self.send_email(user_email, subject, html_body, text_body)
    
    def send_organizer_rejection(self, user_email: str, user_name: str, company_name: str):
        """Send organizer rejection notification"""
        subject = "Organizer Account Application Update"
        
        text_body = f"""
Hello {user_name},

Thank you for your interest in becoming an organizer on our platform.

After reviewing your application for {company_name}, we are unable to approve your account at this time.

If you believe this is an error or would like to discuss this decision, please contact our support team.

Best regards,
Event Platform Team
        """
        
        html_body = f"""
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #666;">Application Update</h2>
        <p>Hello <strong>{user_name}</strong>,</p>
        <p>Thank you for your interest in becoming an organizer on our platform.</p>
        <p>After reviewing your application for <strong>{company_name}</strong>, we are unable to approve your account at this time.</p>
        <p>If you believe this is an error or would like to discuss this decision, please contact our support team.</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            © 2026 Event Platform. All rights reserved.
        </p>
    </div>
</body>
</html>
        """
        
        return self.send_email(user_email, subject, html_body, text_body)
    
    def send_event_reminder(self, user_email: str, user_name: str, 
                           event_title: str, event_date: str, event_location: str):
        """Send event reminder email"""
        subject = f"Reminder: {event_title} is Coming Soon!"
        
        text_body = f"""
Hello {user_name},

This is a reminder that your event is coming soon!

Event: {event_title}
Date: {event_date}
Location: {event_location}

We look forward to seeing you there!

Best regards,
Event Platform Team
        """
        
        html_body = f"""
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #2196F3;">⏰ Event Reminder</h2>
        <p>Hello <strong>{user_name}</strong>,</p>
        <p>This is a friendly reminder that your event is coming soon!</p>
        
        <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #2196F3;">
            <h3 style="margin-top: 0; color: #1565c0;">Event Details</h3>
            <p><strong>Event:</strong> {event_title}</p>
            <p><strong>Date:</strong> {event_date}</p>
            <p><strong>Location:</strong> {event_location}</p>
        </div>
        
        <p>We look forward to seeing you there!</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            © 2026 Event Platform. All rights reserved.
        </p>
    </div>
</body>
</html>
        """
        
        return self.send_email(user_email, subject, html_body, text_body)


# Global email service instance
email_service = EmailService()
