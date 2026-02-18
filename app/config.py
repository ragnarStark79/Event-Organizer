import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


def _parse_cors_origins(value: str | None):
    """Parse CORS origins from env.

    Supports:
    - "*" (allow any origin)
    - comma-separated list
    - empty/None -> sensible local dev defaults
    """
    if not value:
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]

    value = value.strip()
    if value == "*":
        return "*"

    return [v.strip() for v in value.split(",") if v.strip()]


class Config:
    """Base configuration"""
    SECRET_KEY = os.getenv("SECRET_KEY", "supersecret")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "super-secure-secret-key-at-least-32-characters-long")
    
    # Database
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///dev.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }
    
    # Redis
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Rate Limiting
    RATELIMIT_STORAGE_URL = os.getenv("RATELIMIT_STORAGE_URL", "redis://localhost:6379/1")
    RATELIMIT_STRATEGY = "fixed-window"
    RATELIMIT_DEFAULT = "200 per day, 50 per hour"
    
    # CORS
    CORS_ORIGINS = _parse_cors_origins(os.getenv("CORS_ORIGINS"))
    
    # Email
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "True") == "True"
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    
    # Admin
    ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY", "super-secret-admin-key-2026")
    
    # API Documentation
    API_TITLE = os.getenv("API_TITLE", "Event Management Platform API")
    API_VERSION = os.getenv("API_VERSION", "1.0.0")
    
    # Monitoring
    SENTRY_DSN = os.getenv("SENTRY_DSN")


class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    TESTING = False


class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False
    
    # Production-specific settings
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    
    # Ensure secure settings
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"


class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    WTF_CSRF_ENABLED = False
    RATELIMIT_ENABLED = False


# Configuration dictionary
config = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
    "default": DevelopmentConfig
}
