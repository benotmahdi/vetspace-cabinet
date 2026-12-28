# Vet Space — Veterinary Clinic & Pharmacy Management (PWA)

Minimalist, trilingual (**FR / AR RTL / EN**), **DZD** veterinary cabinet & pharmacy management app built on **React + Vite + Tailwind + Supabase + Vercel** — matching the **H BARBER** hosting & installable phone/PC shortcut architecture.

**Production clean start:** Zero test/demo data, zero hardcoded passwords, zero demo quick-login buttons.

## Workspaces
- **Admin (`/admin`)**: Multi-branch KPI dashboard & Recharts analytics, Sales & Unpaid Credits (*Impayés*), Catalog & Branch Stock (batch/lot, expiry alerts, low-stock alerts, restock, inter-branch transfer, movement log), Admin-only Commission Rules (`%` precedence by Vet/Category/Service + payout tracking), Clients & Pets, Queue & Follow-ups, Team/Branches CRUD + password resets, shortcut links, Activity Audit Log, and CSV exports.
- **Veterinarian (`/vet`)**: Fast encounter logging (no appointment required), instant patient search + inline Owner/Pet creation, vitals/notes/next follow-up, services grouped by category with live commission preview, optional medicines with branch stock/expiry badges, sticky **Send to Cashier** bar, history, patient medical timeline, optional waiting queue, and read-only commission balance.
- **Cashier / Vendor POS (`/cashier`)**: Split-screen POS (plus mobile cart drawer) with live pending vet consultations (badge + sound chime), walk-in pharmacy grid with search/category/stock/expiry guards, discounts, `Cash` / `CIB-Edahabia` / `BaridiMob` / `Credit-Partial` payments, debt collection, and printable **80mm thermal receipts & A4 invoices**.

## Phone & PC Home-Screen Shortcuts (PWA)
Open any URL in Chrome (Android / Windows / macOS), Edge (PC), or Safari (iPhone / iPad) and tap **Install App** (or Safari **Share → Add to Home Screen**):
- `/` — Login (`manifest.webmanifest`)
- `/admin` — Admin Command Center (`manifest-admin.webmanifest`)
- `/vet` — Veterinarian Workspace (`manifest-vet.webmanifest`)
- `/cashier` — Pharmacy POS (`manifest-cashier.webmanifest`)

## Local Development (Clean First-Run Setup)
Without Supabase env vars, first launch shows a clean **Set Up Vet Space** wizard to create your real main branch and Admin account (stored locally in `localStorage` with live cross-tab sync):
```bash
npm install
npm run dev
npm test
npm run build
```

## Production Deployment (Supabase + Vercel)
1. Create a Supabase project and run [`supabase/migrations/001_vetspace_schema.sql`](supabase/migrations/001_vetspace_schema.sql) in the SQL Editor (creates all tables, RLS policies, atomic stock/checkout/void RPCs, and enables Realtime).
2. Copy `.env.example` → `.env` and fill `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD` (min 8 chars), `OWNER_FULL_NAME`, `MAIN_BRANCH_NAME`, `MAIN_BRANCH_CODE`.
3. Create the initial branch + Admin account:
   ```bash
   npm run bootstrap:prod -- --dry-run
   npm run bootstrap:prod -- --confirm
   ```
4. Deploy [`supabase/functions/manage-staff-account`](supabase/functions/manage-staff-account/index.ts) via Supabase CLI for Admin-only account creation, deactivation, and password resets.
5. Push to GitHub and deploy to **Vercel** (set `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings -> Environment Variables). `vercel.json` handles SPA routing, PWA manifests, service worker headers, and CSP.
