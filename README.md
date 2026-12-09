# Portfolio

A full-stack personal portfolio: React (Vite + Tailwind) frontend, Express + MongoDB API, and an admin CMS, all running under Docker Compose.

## Run with Docker

```bash
cp .env.example .env        # then set MONGO_URI (Atlas), ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET
docker compose up -d --build
```

- Site: http://localhost
- Admin: http://localhost/admin (log in with ADMIN_EMAIL and ADMIN_PASSWORD from `.env`)

The first boot fills the site with sample content. Replace it from the admin panel.
Data lives in MongoDB Atlas, and uploads are stored in the `uploads` Docker volume, so both survive `docker compose down`.
In Atlas, open **Network Access** and allow your server's IP address (or `0.0.0.0/0`).

## Admin panel

| Page | What you can edit |
|------|-------------------|
| Profile | Name, headline, photo, resume PDF, email, phone, location, about (Markdown), social links |
| Projects | Title, summary, tech stack, **Live Demo** URL, **Source** URL, cover image, **Explain** write-up (Markdown) |
| Experience | Role, company, dates (an empty end date shows as "Present"), description |
| Skills | Name, category, level 1–5 |
| Blog | Markdown posts. Drafts stay hidden until you tick **Published** |
| Messages | Contact form inbox |

## Local development (without building images)

```bash
cd server && npm install && npm run dev     # API on :5000 (reads ../.env)
cd client && npm install && npm run dev     # http://localhost:5173 (proxies /api to :5000)
cd server && npm test                       # API tests (uses in-memory MongoDB)
```

## Deploying

Run the same `docker compose up -d --build` on any VPS. Put a TLS proxy (Caddy, Traefik or nginx) in front of it, then set `COOKIE_SECURE=true`.
Back up the `uploads` volume. Atlas manages the database itself.
