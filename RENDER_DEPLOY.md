# Express Ghana - Render Deployment Guide

## Quick Deploy

1. **Push to GitHub** (this repo)
2. **Connect to Render**: Go to https://dashboard.render.com → New → Blueprint
3. **Select this repository** → Render will detect `render.yaml`
4. **Apply** - Creates:
   - PostgreSQL database (free)
   - API server: `express-ghana-api` 
   - Static site: `express-ghana-client`

## After Deploy

### 1. Update Cross-Service URLs

**API Service** → Settings → Environment Variables:
- `CLIENT_URL` = `https://express-ghana-client.onrender.com` (or your custom domain)

**Client Service** → Settings → Environment Variables:
- `VITE_API_BASE` = `https://express-ghana-api.onrender.com/api` (or your custom domain)

**Redeploy both services** after updating.

### 2. Seed Database (one-time)

In Render Shell (API service):
```bash
npm run seed
```

Creates admin user: `admin@expressghana.com` / `admin123`

### 3. Configure Optional Integrations

Add in API service Environment Variables:
- `DUFFEL_ACCESS_TOKEN` - For live flight data
- `SMTP_*` - For email notifications
- `ADMIN_EMAIL` - Admin notifications

## Services

| Service | Type | Purpose |
|---------|------|---------|
| `express-ghana-api` | Web Service | Node.js/Express API + PWA service worker |
| `express-ghana-client` | Static Site | React/Vite SPA + PWA manifest |
| `express-ghana-db` | PostgreSQL | Database (auto-created) |

## PWA Features

- Installable on mobile/desktop
- Offline caching (static assets, Google Fonts, API)
- Auto-update via service worker
- Home screen shortcuts: Flights, Bookings

## Local Development

```bash
# Terminal 1 - API
cd server && npm install && npm run dev

# Terminal 2 - Client
cd client && npm install && npm run dev
```

## Environment Variables

### API (server/.env)
```
DATABASE_URL=postgresql://...  # Render provides
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-secret
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=10
DUFFEL_ACCESS_TOKEN=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
FROM_EMAIL=
FROM_NAME=Express Ghana
ADMIN_EMAIL=
```

### Client (client/.env)
```
VITE_API_BASE=http://localhost:5000/api
```

## Notes

- Free tier spins down after 15min inactivity (cold start ~30s)
- SQLite used locally, PostgreSQL on Render (auto-switched via DATABASE_URL)
- Service worker serves from `/sw.js` on client domain
- Manifest at `/manifest.webmanifest`