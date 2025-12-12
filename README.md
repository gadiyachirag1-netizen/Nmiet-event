# Nmiet-event

This repo contains a simple seeded catalog system:

- **API**: Express + Prisma (SQLite)
- **Web**: React + Vite + TanStack Query + React Helmet

## Quickstart

```bash
npm install
npm run dev
```

- API: http://localhost:4000/api/health
- Web: http://localhost:5173/catalog

### Key API routes

- `GET /api/categories`
- `GET /api/products` (pagination + filters + search)
- `GET /api/products/:slug` (detail, images, reviews, related)
- `POST /api/products/:slug/reviews` (basic moderation)
