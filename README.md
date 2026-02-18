# Event Management SaaS Platform

A production-ready, enterprise-grade multi-tenant event management platform built with Flask (backend) and React (frontend).

## 🚀 Features

### Backend (Flask)
- **Multi-tenant Architecture** - Isolated data per organizer
- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Organizer, Attendee, Admin roles
- **Event Management** - Complete CRUD with status lifecycle
- **Ticketing System** - Multi-tier pricing with inventory management
- **Booking System** - Concurrency-safe with row-level locking
- **Admin Panel** - Platform management and organizer verification
- **Email Notifications** - Welcome, booking confirmations, etc.
- **Redis Caching** - Optimized performance for public endpoints
- **Comprehensive Testing** - Unit, integration, and load tests

### Frontend (React)
- **Modern Stack** - React 18 + Vite + Tailwind CSS v4.1
- **Authentication Flow** - Login, registration for all user types
- **Public Marketplace** - Event browsing with search and filters
- **Organizer Dashboard** - Event and ticket management
- **Attendee Dashboard** - Booking management
- **Admin Panel** - Platform statistics and user management
- **Reusable Components** - Professional UI component library
- **Responsive Design** - Mobile-first approach

## 📋 Prerequisites

- Python 3.10+
- Node.js 20+
- Docker & Docker Compose (for production deployment)
- PostgreSQL 15+ (or use Docker)
- Redis 7+ (or use Docker)

## 🛠️ Installation

### Development Setup

#### Backend
```bash
# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -e ".[dev]"

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
flask db upgrade

# Start development server
python run.py
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Production Deployment (Docker)

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Flask
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
FLASK_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/eventdb

# Redis
REDIS_URL=redis://localhost:6379/0

# Email (optional)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# Admin
ADMIN_SECRET_KEY=super-secret-admin-key-2026
```

## 📚 API Documentation

### Authentication Endpoints

- `POST /auth/register-organizer` - Register new organizer
- `POST /auth/register-attendee` - Register new attendee
- `POST /auth/register-admin` - Register admin (requires secret)
- `POST /auth/login` - User login

### Public Endpoints

- `GET /public/events` - List published events (paginated)
- `GET /public/events/:id` - Get event details
- `GET /public/events/:id/tickets` - Get event tickets
- `GET /public/events/search` - Search events

### Organizer Endpoints (Protected)

- `GET /organizer/dashboard` - Organizer statistics
- `GET /organizer/events` - List organizer's events
- `POST /organizer/events` - Create new event
- `PUT /organizer/events/:id` - Update event
- `POST /organizer/events/:id/tickets` - Create tickets

### Attendee Endpoints (Protected)

- `GET /attendee/dashboard` - Attendee statistics
- `GET /attendee/bookings` - List user's bookings
- `POST /attendee/book` - Book event tickets
- `PUT /attendee/bookings/:id/cancel` - Cancel booking

### Admin Endpoints (Protected)

- `GET /admin/dashboard` - Platform statistics
- `GET /admin/organizers` - List all organizers
- `PUT /admin/organizers/:id/verify` - Verify organizer
- `GET /admin/analytics` - Platform analytics

## 🧪 Testing

### Run Backend Tests

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/test_auth.py

# Run load tests
locust -f tests/locustfile.py
```

### API Testing Scripts

```bash
# Test main API flows
./test_api.sh

# Test admin functionality
./test_admin_api.sh
```

## 🏗️ Architecture

### Backend Structure
```
app/
├── api/           # API blueprints (auth, organizer, attendee, admin, public)
├── models/        # Database models
├── services/      # Business logic (caching, etc.)
├── utils/         # Utilities (email, logging, error handlers)
└── schemas/       # Validation schemas
```

### Frontend Structure
```
frontend/src/
├── api/           # API service layer
├── components/    # Reusable UI components
├── pages/         # Route-based pages
├── context/       # React context (AuthContext)
├── routes/        # Protected route components
└── utils/         # Helper functions
```

## 🚀 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

This is a production project. For contributions, please follow standard Git workflow:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For issues and questions, please open a GitHub issue.
