# 🚀 Deployment Guide - Event Management Platform

## Table of Contents
1. [Local Development](#local-development)
2. [Docker Deployment](#docker-deployment)
3. [Production Deployment](#production-deployment)
4. [Running Tests](#running-tests)
5. [Monitoring](#monitoring)

---

## 1. Local Development

### Prerequisites
- Python 3.10+
- Redis (optional, for caching)
- PostgreSQL (optional, SQLite works for dev)

### Setup
```bash
# Install dependencies
pip install -e .

# Copy environment file
cp .env.example .env

# Edit .env and configure your settings
nano .env

# Initialize database
flask db upgrade

# Run development server
python run.py
```

### Running with Redis Cache
```bash
# Start Redis
redis-server

# Start app (will auto-detect Redis)
python run.py
```

---

## 2. Docker Deployment

### Quick Start with Docker Compose
```bash
# Build and start all services (PostgreSQL + Redis + Flask + Nginx)
docker-compose up -d

# View logs
docker-compose logs -f web

# Run migrations
docker-compose exec web flask db upgrade

# Stop services
docker-compose down
```

### Individual Services
```bash
# Build only the Flask app
docker build -t event-platform .

# Run Flask app
docker run -p 5000:5000 --env-file .env event-platform
```

---

## 3. Production Deployment

### Environment Configuration
1. **Generate secure keys:**
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

2. **Update `.env` file:**
```env
FLASK_ENV=production
SECRET_KEY=<generated-key-here>
JWT_SECRET_KEY=<generated-key-here>
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_URL=redis://host:6379/0
SENTRY_DSN=<your-sentry-dsn>
```

### Database Migration
```bash
# Production migration
FLASK_ENV=production flask db upgrade
```

### Using Gunicorn (Production Server)
```bash
# Run with Gunicorn
gunicorn --bind 0.0.0.0:5000 \
         --workers 4 \
         --timeout 120 \
         --access-logfile logs/access.log \
         --error-logfile logs/error.log \
         run:app
```

### Nginx Configuration
- Copy `nginx.conf` to `/etc/nginx/nginx.conf`
- Configure SSL certificates in the HTTPS section
- Restart Nginx: `sudo systemctl restart nginx`

### SSL/HTTPS Setup
```bash
# Using Let's Encrypt
sudo certbot --nginx -d yourdomain.com
```

---

## 4. Running Tests

### Unit Tests
```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/test_auth.py -v

# Run unit tests only
pytest -m unit

# Run integration tests
pytest -m integration
```

### Load Testing with Locust
```bash
# Start Locust
locust -f tests/locustfile.py --host=http://localhost:5001

# Open browser to http://localhost:8089
# Configure users and spawn rate
```

### API Testing Script
```bash
# Run comprehensive API tests
./test_api.sh

# Run admin API tests
./test_admin_api.sh
```

---

## 5. Monitoring

### Health Check
```bash
curl http://localhost:5000/health
```

### Logs
```bash
# Application logs
tail -f logs/app.log

# Gunicorn access logs
tail -f logs/access.log

# Docker logs
docker-compose logs -f web
```

### Sentry Integration
Add Sentry DSN to `.env`:
```env
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

### Redis Monitoring
```bash
# Connect to Redis CLI
redis-cli

# Monitor cache statistics
redis-cli INFO stats
```

---

## Performance Tuning

### Gunicorn Workers
```bash
# Formula: (2 x CPU cores) + 1
# For 4 cores:
gunicorn --workers 9 --bind 0.0.0.0:5000 run:app
```

### Database Connection Pooling
Already configured in `config.py`:
- `pool_pre_ping`: True
- `pool_recycle`: 300 seconds

### Redis Caching
- Public events: 3 minutes TTL
- Event tickets: 1 minute TTL
- Cache auto-invalidation on updates

---

## Troubleshooting

### Redis Connection Failed
If Redis is not available, the app will still work but without caching.

### Database Migration Issues
```bash
# Reset database (CAUTION: Destroys all data)
flask db downgrade base
flask db upgrade
```

### Permission Issues
```bash
# Create logs directory
mkdir -p logs
chmod 755 logs
```

---

## Security Checklist

- [ ] Change all default secrets in `.env`
- [ ] Enable HTTPS/SSL in production
- [ ] Configure firewall rules
- [ ] Set up regular database backups
- [ ] Enable rate limiting (already configured)
- [ ] Review CORS origins in `.env`
- [ ] Configure Sentry for error tracking
- [ ] Set secure cookie flags (already in config)
- [ ] Regular dependency updates

---

## Support

For issues and questions:
- Check logs: `logs/app.log`
- Health endpoint: `/health`
- API documentation: `/` (root endpoint)

