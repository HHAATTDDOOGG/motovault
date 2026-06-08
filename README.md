# MotoVault 🏍️

A personal motorcycle maintenance tracker PWA built with React, TypeScript, Vite, Tailwind CSS, and Supabase. Apple Liquid Glass design aesthetic. Dark mode only.

---

## Features

- **Smart Maintenance Engine** — automatically calculates next due km/date, remaining km/days, overdue status
- **Motor Health Score** — 0–100% score based on maintenance status
- **Fuel Tracker** — log fill-ups, auto-calculate km/L, view efficiency trends
- **Expense Tracker** — track all motorcycle costs with monthly/yearly breakdown
- **PDF Export** — full service record as downloadable PDF
- **QR Code** — shareable motorcycle profile QR code
- **Push Notifications** — overdue and due-soon alerts via Web Push (works when app is closed)
- **PWA** — installable on iPhone/iPad via "Add to Home Screen", offline-capable
- **Supabase Auth** — Google OAuth + Magic Link login

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, TypeScript, Vite          |
| Styling   | Tailwind CSS, Framer Motion         |
| State     | TanStack React Query v5             |
| Backend   | Supabase (Postgres + Auth + Edge)   |
| PWA       | vite-plugin-pwa, Workbox            |
| Push      | Web Push + VAPID + Supabase Edge    |
| Hosting   | Vercel                              |

---

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd motovault
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run migrations in order:
   ```
   supabase/migrations/001_initial_schema.sql
   supabase/migrations/002_rls_policies.sql
   supabase/migrations/003_seed_maintenance_types.sql
   supabase/migrations/004_push_subscriptions.sql
   ```
3. Go to **Authentication → Providers** and enable:
   - **Google** (add your Google OAuth credentials)
   - **Email** (Magic Link — enabled by default)
4. Go to **Authentication → URL Configuration** and set:
   - Site URL: `https://your-domain.vercel.app`
   - Redirect URLs: `https://your-domain.vercel.app/**`

### 3. Generate VAPID Keys

```bash
npm run generate-vapid
```

Copy the output keys into your `.env` file.

### 4. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

VITE_VAPID_PUBLIC_KEY=your-generated-public-key
VAPID_PRIVATE_KEY=your-generated-private-key
VAPID_SUBJECT=mailto:you@youremail.com

SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> **Where to find Supabase keys:** Project → Settings → API

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Deploy to Vercel

### Option A — Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option B — Vercel Dashboard

1. Push code to GitHub
2. Import repository at [vercel.com/new](https://vercel.com/new)
3. Add environment variables (same as `.env` but without `VITE_` stripping):

| Variable                | Value                    |
|-------------------------|--------------------------|
| `VITE_SUPABASE_URL`     | Your Supabase URL        |
| `VITE_SUPABASE_ANON_KEY`| Your anon key            |
| `VITE_VAPID_PUBLIC_KEY` | Generated public key     |
| `VAPID_PRIVATE_KEY`     | Generated private key    |
| `VAPID_SUBJECT`         | `mailto:you@email.com`   |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key     |

4. Deploy. Build command: `npm run build`. Output: `dist`.

---

## Deploy Supabase Edge Functions

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase login
supabase link --project-ref your-project-ref

# Set Edge Function secrets
supabase secrets set VAPID_PRIVATE_KEY=your-private-key
supabase secrets set VITE_VAPID_PUBLIC_KEY=your-public-key
supabase secrets set VAPID_SUBJECT=mailto:you@email.com
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Deploy functions
supabase functions deploy send-push-notification
supabase functions deploy check-maintenance-due
```

### Schedule Daily Notification Checks

In Supabase Dashboard → **Database → Extensions**, enable `pg_cron`, then run:

```sql
SELECT cron.schedule(
  'check-maintenance-daily',
  '0 8 * * *',  -- Every day at 8:00 AM UTC
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/check-maintenance-due',
    headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY", "Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
```

---

## PWA Installation (iPhone/iPad)

1. Open the app URL in **Safari**
2. Tap the **Share** button (box with arrow)
3. Tap **"Add to Home Screen"**
4. Tap **"Add"**

The app will appear on your home screen and run in full-screen standalone mode.

---

## Push Notifications Setup

1. Open the app after installing
2. Tap the **bell icon** in the top bar (appears when not yet subscribed)
3. Allow notifications when prompted
4. Notifications will arrive even when the app is closed

> **Note:** Push notifications on iOS require iOS 16.4+ and the app must be installed via "Add to Home Screen."

---

## App Icons

Replace the placeholder references in `public/icons/` with your real PNG icons:

| File            | Size    | Usage                    |
|-----------------|---------|--------------------------|
| `icon-72.png`   | 72×72   | Legacy Android           |
| `icon-96.png`   | 96×96   | Legacy / favicon         |
| `icon-128.png`  | 128×128 | Chrome Web Store         |
| `icon-144.png`  | 144×144 | IE/Edge                  |
| `icon-152.png`  | 152×152 | iPad touch icon          |
| `icon-192.png`  | 192×192 | Android / maskable       |
| `icon-384.png`  | 384×384 | Android                  |
| `icon-512.png`  | 512×512 | Splash screen / maskable |

Use a tool like [PWA Asset Generator](https://github.com/elegantapp/pwa-asset-generator) to generate all sizes from one source image.

---

## Project Structure

```
motovault/
├── public/                    # Static assets + PWA manifest
├── src/
│   ├── components/            # Shared UI (glass, layout, common)
│   ├── features/              # Feature modules
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── garage/
│   │   ├── maintenance/
│   │   ├── fuel/
│   │   └── expenses/
│   ├── hooks/                 # React Query data hooks
│   ├── lib/                   # Utilities (engine, score, pdf, etc.)
│   ├── service-worker/        # SW source
│   └── types/                 # TypeScript types
├── supabase/
│   ├── migrations/            # SQL migrations (run in order)
│   └── functions/             # Edge Functions
└── scripts/                   # VAPID key generator
```

---

## Customisation

### Change Maintenance Intervals

Per-motorcycle interval overrides are stored in `maintenance_interval_overrides`. Tap **Garage → Maintenance Intervals → Edit** to customise any interval.

### Add More Maintenance Types

Run SQL in Supabase:

```sql
INSERT INTO maintenance_types (name, category, interval_km, interval_months, description, sort_order)
VALUES ('Your Service', 'Engine', 5000, NULL, 'Description here', 99);
```

### Change Currency

Edit `src/lib/utils.ts` → `formatCurrency()` — change `'PHP'` to your currency code.

---

## License

MIT — personal use.
