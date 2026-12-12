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
| Certificates | Certificates in any user-defined category, with provider, date, uploaded file, and verification URL |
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

For a Render deployment with a separate Static Site and API Web Service:

- Set `VITE_API_URL` on the Static Site to the API origin, for example `https://your-api.onrender.com` (do not include `/api`), then redeploy the site.
- Set `CLIENT_ORIGIN` on the API service to the Static Site's exact origin, such as `https://your-site.onrender.com`.
- Set `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=none` on the API service because separate `onrender.com` frontend and API hosts are cross-site. If both services use custom domains under the same site, `COOKIE_SAME_SITE=strict` can be used instead.
- Verify the API with `curl https://your-api.onrender.com/health`.

The client uses the same-origin `/api` path when `VITE_API_URL` is unset, preserving the Docker and local Vite proxy setup.
