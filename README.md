# Scam Shield

**"Your Digital Safety, Protected."**

Scam Shield is a full-stack AI cybersecurity web application that helps users evaluate suspicious SMS/WhatsApp/social media messages, phishing emails, and URLs using Google Gemini on the server and persists results per user in Google Cloud SQL for PostgreSQL.

## Key Features

- **Liquid Glassmorphism Dashboard**: Light ivory and deep-maroon crystal glass interface with responsive desktop, tablet, and mobile navigation.
- **AI Message Scanner**: Analyzes SMS, WhatsApp, social media, and other suspicious messages using Gemini structured JSON output.
- **Email Scanner**: Reviews sender address, subject line, and body content for phishing cues, impersonation, urgency, and payment demands.
- **Safe URL Scanner**: Performs local pattern-based structural analysis (subdomains, IP hosts, shorteners, punycode, unusual TLDs, special characters) without ever visiting or fetching submitted URLs.
- **Live PostgreSQL Analytics**: Risk distribution donut chart, 14-day scanning activity area chart, KPI summary cards, and recent scan history powered directly by PostgreSQL aggregations.
- **Scan History & Preferences**: Searchable, filterable history table with detail inspection, individual delete, clear-all confirmation, and persisted user settings.
- **Security Guide**: Practical editorial guides covering phishing, fake job offers, online payment scams, suspicious links, and personal data protection.
- **Authentication**: Google Sign-In via Firebase Auth with cryptographic server-side ID token verification on every protected API route.

## Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, custom liquid glassmorphism styles, Recharts, Lucide icons.
- **Backend**: Node.js, Express, TypeScript (`tsx`), Zod validation, centralized error handling.
- **AI Service**: Official `@google/genai` SDK calling the Gemini Interactions API (`gemini-helium`) exclusively server-side with structured JSON schema validation.
- **Database**: Google Cloud SQL for PostgreSQL managed with Drizzle ORM (`src/db/schema.ts`, `src/db/index.ts`, `src/db/drizzle.config.ts`) and a reference SQL migration (`drizzle/0000_initial.sql`).

## Project Structure

```
server.ts                     # Express entry point (API + Vite dev / dist static)
server/
  lib/firebase-admin.ts       # Firebase Admin ID token verifier
  middleware/auth.ts          # Bearer token auth middleware
  middleware/errorHandler.ts  # AppError & JSON error responder
  routes/api.ts               # REST endpoints (/api/scans/*, /api/analytics, /api/settings)
  services/geminiService.ts   # Server-side Gemini AI structured analysis
  services/dbService.ts       # Drizzle PostgreSQL queries & aggregations
  services/scanService.ts     # Orchestrates validation, URL inspection, AI, and DB writes
  utils/urlParser.ts          # Local-only structural URL analyzer (no outbound requests)
  utils/validation.ts         # Zod input & AI response schemas
src/
  db/schema.ts                # PostgreSQL schema (users, scans, application_settings)
  db/index.ts                 # Lazy pg.Pool configured via discrete SQL_* env vars
  db/drizzle.config.ts        # Drizzle Kit config for migrations
  lib/firebase.ts             # Client Firebase Auth helper
  lib/api.ts                  # Typed frontend API client
  lib/formatters.ts           # Risk metadata & date helpers
  components/                 # Sidebar, Topbar, Overview, Scanners, History, Guide, Settings
  App.tsx                     # Root workspace shell
  index.css                   # Tailwind v4 + liquid glassmorphism design tokens
drizzle/
  0000_initial.sql            # Reference SQL migration matching src/db/schema.ts
```

## Environment Variables

See `.env.example` for all required server-side variables:

- `GEMINI_API_KEY` — Gemini API key (configured via server secrets; never exposed to the browser)
- `APP_URL` — Public service URL
- `SQL_HOST` — PostgreSQL host or Cloud SQL Unix socket path
- `SQL_USER` — Runtime database username
- `SQL_PASSWORD` — Runtime database password
- `SQL_DB_NAME` — Database name
- `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` — Development-only credentials for pushing schema changes via `npm run db:push`

## Scripts

- `npm run dev` — Starts Express + Vite dev server on port `3000`
- `npm run build` — Compiles the Vite production bundle to `dist/`
- `npm run start` — Runs the full-stack server via `tsx server.ts`
- `npm run db:push` — Pushes `src/db/schema.ts` to PostgreSQL using Drizzle Kit
- `npm run lint` — Type-checks the project with `tsc --noEmit`

## Important Safety Note

AI-assisted risk scoring and pattern-based URL inspection highlight known indicators of online fraud, phishing, and impersonation. They cannot guarantee 100% accuracy or conclusively confirm whether a website is safe.
