# Installation & Setup Guide

## Prerequisites
- Node.js v16+ and npm
- PostgreSQL 12+ (or Docker)
- Git

## Quick Start (with Docker)

### 1. Start PostgreSQL with Docker
```bash
docker-compose up -d
```

This will start a PostgreSQL database on `localhost:5432` with:
- Username: `postgres`
- Password: `postgres`
- Database: `nmiet_event`

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Database
```bash
cd backend
npm run generate   # Generate Prisma client
npm run migrate    # Create tables
npm run seed       # Seed with demo data
cd ..
```

### 4. Start Development Servers
```bash
npm run dev
```

This will start:
- **Backend API**: http://localhost:5000
- **Frontend**: http://localhost:5173

## Quick Start (with Local PostgreSQL)

If you have PostgreSQL installed locally:

### 1. Create Database
```bash
createdb nmiet_event
```

### 2. Update DATABASE_URL
Edit `backend/.env`:
```
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/nmiet_event
```

### 3. Install & Setup
```bash
npm install
cd backend
npm run generate
npm run migrate
npm run seed
cd ..
```

### 4. Start Development
```bash
npm run dev
```

## Demo Login Credentials

After seeding, you can login with:

**Admin Panel:**
- Email: `admin@example.com`
- Password: `admin123`
- URL: http://localhost:5173/login → Click through to /admin

**Customer:**
- Email: `customer1@example.com`
- Password: `customer123`
- URL: http://localhost:5173/login

## Environment Variables

### Backend (.env)
Copy from `.env.example` and update:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nmiet_event
JWT_SECRET=your-secret-key
JWT_EXPIRY=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## Troubleshooting

### "Cannot find module 'prisma'"
```bash
cd backend && npm install && cd ..
npm install
```

### "connection refused" on database
- Check PostgreSQL is running
- Verify DATABASE_URL is correct
- If using Docker: `docker-compose ps`

### Port already in use
- Backend: Change PORT in `.env`
- Frontend: Vite will use next available port

### Node modules out of sync
```bash
rm -rf node_modules backend/node_modules frontend/node_modules
npm install
```

### Prisma migration issues
```bash
cd backend
npx prisma db push --force-reset  # Warning: This deletes all data
npm run seed
cd ..
```

## Database Migrations

After schema changes:
```bash
cd backend
npx prisma migrate dev --name your_migration_name
cd ..
```

## Building for Production

```bash
npm run build
```

This creates:
- `backend/dist/` - Compiled backend
- `frontend/dist/` - Built frontend assets

## Project Verification

After setup, verify everything works:

1. **Check API Health**
   ```bash
   curl http://localhost:5000/health
   ```

2. **Check Frontend Loads**
   - Visit http://localhost:5173
   - Should redirect to login

3. **Test Login**
   - Use demo credentials above
   - Should redirect to dashboard/orders

4. **Check Admin Dashboard**
   - Login as admin
   - Should see dashboard with charts and KPIs

## Development Workflow

```bash
# Terminal 1: Start databases
docker-compose up

# Terminal 2: Start development servers
npm run dev

# Terminal 3: Optional - Watch for TypeScript errors in backend
cd backend && npm run build -- --watch
```

## Notes

- Changes to backend TypeScript files auto-reload via `tsx watch`
- Frontend hot-reloads via Vite
- Database migrations stored in `backend/prisma/migrations/`
- Uploaded product images stored in `backend/uploads/`
- Default demo users created by seed script
