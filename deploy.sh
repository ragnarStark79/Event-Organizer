#!/bin/bash
# Production deployment script

set -e

echo "🚀 Starting deployment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please copy .env.example and configure it."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pip install -e .

# Run database migrations
echo "🗄️  Running database migrations..."
flask db upgrade

# Create logs directory
mkdir -p logs

# Start Redis (if not using Docker)
echo "🔄 Checking Redis..."
if ! redis-cli ping > /dev/null 2>&1; then
    echo "⚠️  Redis not running. Please start Redis or use Docker Compose."
fi

# Run tests
echo "🧪 Running tests..."
pytest tests/ -v --cov=app --cov-report=term-missing

# Start production server
echo "✅ Starting production server with Gunicorn..."
gunicorn --bind 0.0.0.0:5000 --workers 4 --timeout 120 --access-logfile logs/access.log --error-logfile logs/error.log run:app
