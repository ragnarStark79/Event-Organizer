import os
from flask import Flask
from .config import config
from .extensions import db, migrate, jwt, cors, limiter, redis_client
from .utils.error_handlers import register_error_handlers
from .utils.logger import setup_logging
from redis import Redis


def create_app(config_name=None):
    """Application factory pattern with production enhancements"""
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')
    
    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    
    # Configure CORS properly for development
    cors.init_app(
        app,
        resources={r"/*": {
            "origins": app.config['CORS_ORIGINS'],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True,
            "expose_headers": ["Content-Type", "Authorization"]
        }}
    )
    
    limiter.init_app(app)
    
    # Setup logging
    logger = setup_logging(app)
    
    # Initialize Redis
    try:
        from app.extensions import redis_client as rc
        import app.extensions as ext
        ext.redis_client = Redis.from_url(app.config['REDIS_URL'], decode_responses=True)
        
        # Initialize cache service
        from app.services.cache_service import CacheService
        import app.services.cache_service as cache_module
        cache_module.cache_service = CacheService(ext.redis_client)
        
        logger.info("Redis connected successfully")
    except Exception as e:
        logger.warning(f"Redis connection failed: {e}. Caching disabled.")
        ext.redis_client = None
    
    # Initialize Sentry for error monitoring (if configured)
    if app.config.get('SENTRY_DSN'):
        try:
            import sentry_sdk
            from sentry_sdk.integrations.flask import FlaskIntegration
            
            sentry_sdk.init(
                dsn=app.config['SENTRY_DSN'],
                integrations=[FlaskIntegration()],
                traces_sample_rate=1.0,
                environment=config_name
            )
            logger.info("Sentry monitoring initialized")
        except Exception as e:
            logger.warning(f"Sentry initialization failed: {e}")

    # Register blueprints
    from .api.auth import auth_bp
    from .api.organizer import organizer_bp
    from .api.attendee import attendee_bp
    from .api.public import public_bp
    from .api.admin import admin_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(organizer_bp, url_prefix="/organizer")
    app.register_blueprint(attendee_bp, url_prefix="/attendee")
    app.register_blueprint(public_bp, url_prefix="/public")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    
    # Register error handlers
    register_error_handlers(app)
    
    # Health check endpoint
    @app.route('/health')
    def health_check():
        """Health check endpoint for monitoring"""
        return {
            "status": "healthy",
            "version": app.config['API_VERSION'],
            "environment": config_name
        }, 200
    
    # API documentation endpoint
    @app.route('/')
    def index():
        """API information endpoint"""
        return {
            "api": app.config['API_TITLE'],
            "version": app.config['API_VERSION'],
            "documentation": "/docs",
            "health": "/health"
        }, 200

    logger.info(f"Application initialized in {config_name} mode")
    return app
