# 🚀 Frontend Deployment Guide

## Production Build & Deployment

### Quick Start (Local Build)

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker Deployment (Recommended)

#### 1. Build Frontend Docker Image
```bash
cd frontend
docker build -t event-platform-frontend .
```

#### 2. Run Full Stack with Docker Compose
```bash
# From project root
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Environment Variables

**Development (.env):**
```env
VITE_API_BASE_URL=http://localhost:5000
```

**Production (.env.production):**
```env
VITE_API_BASE_URL=http://your-domain.com
```

### Nginx Configuration

The frontend includes an optimized Nginx configuration with:
- SPA routing (serves index.html for all routes)
- Gzip compression
- Static asset caching (1 year)
- Security headers
- Health check endpoint

### Production Checklist

- [ ] Update `VITE_API_BASE_URL` in `.env.production`
- [ ] Run production build: `npm run build`
- [ ] Test build locally: `npm run preview`
- [ ] Build Docker image
- [ ] Configure SSL certificates (optional)
- [ ] Update `docker-compose.yml` environment variables
- [ ] Deploy with Docker Compose
- [ ] Verify health endpoints
- [ ] Test all user journeys

### Architecture

```
┌─────────────┐
│   Nginx     │ :80, :443
│  (Gateway)  │
└──────┬──────┘
       │
       ├─────────────────┐
       │                 │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│  Frontend   │   │   Backend   │
│   (React)   │   │   (Flask)   │
│    :80      │   │    :5000    │
└─────────────┘   └──────┬──────┘
                         │
                ┌────────┴────────┐
                │                 │
                ▼                 ▼
         ┌─────────────┐   ┌─────────────┐
         │ PostgreSQL  │   │    Redis    │
         │    :5432    │   │    :6379    │
         └─────────────┘   └─────────────┘
```

### Health Checks

- Frontend: `http://localhost/health`
- Backend: `http://localhost/auth/login` (should return 405 for GET)

### Troubleshooting

**Issue: API calls fail**
- Verify `VITE_API_BASE_URL` is set correctly
- Check Nginx gateway configuration
- Ensure backend is running

**Issue: Routes return 404**
- Verify Nginx `try_files` directive for SPA routing
- Check that `index.html` is in `/usr/share/nginx/html`

**Issue: Slow initial load**
- Enable Nginx gzip compression (already configured)
- Verify static asset caching headers
- Use CDN for production (optional)

### Performance Optimization

The frontend includes:
- ✅ Code splitting with Vite
- ✅ Lazy loading routes
- ✅ Gzip compression
- ✅ Asset caching (1 year)
- ✅ Minified production build
- ✅ Tree shaking
- ✅ Multi-stage Docker build

### Security

Security headers configured:
- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection: 1; mode=block`

### Monitoring

Recommended monitoring tools:
- Nginx access/error logs
- Browser DevTools (Network, Performance)
- Lighthouse for performance audits
- Google Analytics (optional)

---

**Production-Ready! 🎉**
