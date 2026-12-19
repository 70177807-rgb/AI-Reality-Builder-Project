# AI Reality Builder — Production Deployment Guide (`https://airealitybuilder.com`)

**Tagline:** *"Your Land. Your Budget. Your Dream Home. Built with AI."*  
**Target Market:** Pakistan (Lahore) | **Primary Currency:** PKR

---

## 1. Local Setup & Verification

```bash
# 1. Copy environment template
cp .env.example .env.local

# 2. Install dependencies
npm install

# 3. Start development server (auto-initializes SQLite WAL DB & seeds verified records)
npm run dev

# 4. Production build & server test
npm run build
npm run start
```

---

## 2. Production Database Setup (Supabase Realtime PostgreSQL)

1. Create a new Supabase project at `https://supabase.com` (select **Singapore / ap-southeast-1** or **Mumbai** for lowest latency to Lahore, Pakistan).
2. Open the **SQL Editor** in Supabase and run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql).
3. Enable **Supabase Realtime** on `vendors`, `furniture_products`, `architect_firms`, `material_rates`, `visitor_leads`, and `projects`.
4. Copy your project credentials into production environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Strictly backend-only!)
   - `DATABASE_URL`
   - `AUTH_SESSION_SECRET` (Generate via `openssl rand -hex 32`)
   - `ADMIN_SETUP_KEY` (Strong secret used once on `/admin` to promote your owner account)

---

## 3. Deploying Live to `https://airealitybuilder.com` with Automatic SSL

### Option A: Vercel + Supabase (Recommended Zero-Downtime Next.js Hosting)
1. Push this repository to a private GitHub / GitLab repository.
2. Import the repository into **Vercel** (`Framework Preset: Next.js`).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Navigate to **Project Settings → Domains** and add:
   - `airealitybuilder.com`
   - `www.airealitybuilder.com` (redirect to `airealitybuilder.com`)
5. Update your domain registrar's DNS records:
   - **A Record** (`@`): `76.76.21.21`
   - **CNAME Record** (`www`): `cname.vercel-dns.com`
6. Vercel automatically provisions and renews **Let's Encrypt TLS/SSL certificates** (`https://airealitybuilder.com`), paired with the `Strict-Transport-Security` (HSTS) headers pre-configured in `next.config.mjs`.

### Option B: Ubuntu VPS (Nginx + Certbot SSL + PM2 / Docker)
1. Provision an Ubuntu 24.04 LTS VPS (4 GB+ RAM), install Node.js LTS, Nginx, and Certbot.
2. Build and run with PM2:
   ```bash
   npm ci
   npm run build
   pm2 start npm --name "airealitybuilder" -- start
   ```
3. Point `airealitybuilder.com` DNS `A` record to your VPS IP, configure Nginx reverse proxy to `http://127.0.0.1:3000`, and run:
   ```bash
   sudo certbot --nginx -d airealitybuilder.com -d www.airealitybuilder.com
   ```

---

## 4. First-Time Live Admin CMS Activation
1. Register your owner account at `https://airealitybuilder.com/auth/register`.
2. Visit `https://airealitybuilder.com/admin` and enter your `ADMIN_SETUP_KEY`.
3. From `/admin`, you can immediately update:
   - **Miss Sumbal's live WhatsApp number** (`vendors.whatsapp_number`) for **Fantac Furniture**
   - **Primary Architect firm name, Instagram URL & per-sqft rates** (`03054507020`)
   - **Lahore PKR Material & Labour Rates** (`material_rates`)
