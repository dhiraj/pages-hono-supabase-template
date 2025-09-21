# Cloudflare Pages + Hono + Supabase — Starter Template

This repository is a minimal starter template that demonstrates:
- Cloudflare Pages **Functions** using **Hono** for routes (`functions/api/[[path]].ts`)
- A tiny static frontend (`public/index.html`) that talks to the API
- The API proxies to **Supabase** using the REST (PostgREST) endpoints with the Service Role key (server-side only)

## Quick overview
- `functions/api/[[path]].ts` — Hono app exposing `/api/*` endpoints:
  - `GET /api/` -> health
  - `GET /api/users` -> fetch rows from `users` table in Supabase
  - `POST /api/users` -> insert row into `users` table (returns representation)

- `public/index.html` — simple single-page UI to list/add users via the API.

## Setup (local dev)
1. Install dependencies:
   ```bash
   npm install
   npm install -D wrangler
   ```
2. Create a Supabase project and add a `users` table. Example SQL (pick one of the two UUID options):
   ```sql
   -- Option A: pgcrypto (recommended on modern Supabase projects)
   CREATE EXTENSION IF NOT EXISTS "pgcrypto";
   CREATE TABLE users (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     email text,
     name text,
     created_at timestamptz DEFAULT now()
   );

   -- Option B: uuid-ossp
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
   CREATE TABLE users (
     id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
     email text,
     name text,
     created_at timestamptz DEFAULT now()
   );
   ```

3. For local testing, update `wrangler.toml` with your account id (optional) or just provide the SUPABASE vars in `[vars]` section. Example:
   ```toml
   [vars]
   SUPABASE_URL = "https://your-project.supabase.co"
   SUPABASE_SERVICE_ROLE_KEY = "SERVICE_ROLE_KEY_HERE"
   ```

4. Start local development:
   ```bash
   npx wrangler pages dev .
   ```
   This will run Cloudflare Pages locally and serve your static files + functions.
   If you prefer, set real env vars in your Cloudflare Pages dashboard and use the Pages dev command.

## Deployment
1. Push this repo to GitHub.
2. In Cloudflare Dashboard -> Pages -> Create project -> connect repo.
3. Environment variables (in Pages project settings):
   - `SUPABASE_URL` → `https://<project>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` → *Service Role Key* (server-side only)
4. No build command required for this barebones template. Use framework preset: None.

## Notes & security
- **Never expose** your Supabase service role key to client-side code. This template uses server-side functions to keep it secret.
- This template uses Supabase REST API directly to avoid runtime compatibility issues with some `supabase-js` versions in Workers runtimes.
- For production: configure Row Level Security and policies per best practices; use the service role key only for trusted server operations.

## Files included
- `functions/api/[[path]].ts` — Hono serverless API
- `public/index.html` — simple UI
- `package.json`, `wrangler.toml`, `.gitignore`

## License
MIT
