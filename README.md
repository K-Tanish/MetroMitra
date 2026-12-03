# Metro Mitra

A ridership growth, loyalty, carbon-tracking, and QR ticket booking prototype for the Pune Metro network across the Purple, Aqua, and Pink (Line 3) corridors.

**Live App (Google Cloud Run):** https://metro-mitra-179387619998.us-central1.run.app/  
- Commuter App: https://metro-mitra-179387619998.us-central1.run.app/app  
- Operator Dashboard: https://metro-mitra-179387619998.us-central1.run.app/operator  
- Brand Portal: https://metro-mitra-179387619998.us-central1.run.app/brand

Metro Mitra connects two metro operators (**Maha-Metro** for Purple and Aqua lines, and **PITCMRL** for Pink Line) with commuters and local station-area merchants through a single shared client-side state.

## Surfaces and Routes

The application runs as a single Vite + React SPA with three integrated surfaces backed by `localStorage`:

- **`/app` (Commuter App):** Rendered inside a 390px mobile frame centered on desktop with a demo rider switcher and six bottom navigation tabs:
  - **Home:** Rolling 30-day trip count, active commute streak, CO2 saved, loyalty points balance, `Line 3 Explorer` badge, recent trips, and quick access to ticket booking and the Year Wrap.
  - **Book:** Official Pune Metro-inspired journey planner (`Plan Your Journey`) with line-aware routing, `District Court (Civil Court)` interchange transfers, slab fare estimation (INR 10 to INR 35), `Nearest Landmark From Station` lookup, and simulated QR ticket issuance (`MM-TKT-...`) that awards loyalty points and records trips live.
  - **Trips:** Chronological trip history with Purple, Aqua, and Pink line indicators, peak/off-peak tags, distances, and per-trip CO2 savings.
  - **Carbon:** Total CO2 avoided compared to each rider's pre-metro mode, a weekly Recharts bar chart, and transparent emission-factor assumptions.
  - **Rewards:** Points balance, target-matched offers (all riders, off-peak, reverse-direction, lapsed, new Pink Line riders), instant point deduction, and generated `PMR-...` redemption codes.
  - **Wrap:** A 6-card swipeable/tappable story recap (`2026 Metro Mitra Wrap`) covering total trips, signature route, busiest day, CO2 saved, city rank percentile, and a `Metro Mitra Completionist` card for 3-line riders.
  - **Community (`Soon`):** Disabled roadmap placeholder tab outlining line-wise rider rooms and an operator issue feed.
- **`/operator` (Operator Dashboard & Campaign Builder):**
  - Filterable across `All lines`, `Maha-Metro`, and `PITCMRL`.
  - Store-derived KPIs (14-day active riders, 30-day trips, retention rate, live redemptions, and ESG-ready CO2 saved with assumptions toggle).
  - Recharts visualizations for daily ridership, ridership by line, peak vs. off-peak split, and Pink Line Hinjewadi morning/evening peak direction split.
  - Pink Line weekly adoption tracking (including Purple/Aqua crossover riders), underperforming active stations ranking, pending stations notice, and 14+ day lapsed riders list.
  - **Campaign Builder:** Launch targeted campaigns (`off-peak`, `reverse-direction`, `lapsed`, `new-pink`) that immediately appear in matching commuters' wallets and track live redemptions without refreshing.
- **`/brand` (Brand Portal):**
  - Merchant form for local Pune businesses near metro stations to publish offers directly into the commuter wallet and monitor redemptions.

## Tech Stack

- **Frontend:** React 19, Vite 6, React Router 7
- **Styling:** Tailwind CSS v4 (Inter font, Purple `#6D3FA3`, Aqua `#1BA8B8`, Pink `#E0488B`)
- **Charts:** Recharts 2
- **State:** React Context (`src/store/AppStore.jsx`) persisted to `localStorage` with cross-tab `storage` synchronization and seed data from `src/data/seed.json`
- **Backend / Database / Auth:** None (client-side prototype)

## Getting Started Locally

Prerequisites: Node.js 20+ and npm.

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Regenerating Simulated Seed Data

The dataset in `src/data/seed.json` (53 stations across Purple, Aqua, and Pink lines, 152 riders, 8,186 trips, fictional station-area offers, and sample campaigns/redemptions) is generated deterministically by:

```bash
node scripts/generateSeed.js
```

Emission factors (g CO2 per passenger-km) and calculation helpers live in `src/config/carbon.js`.

## Project Structure

```text
.
├── public/
│   └── pune-metro-logo.png          # Official Pune Metro logo asset (favicon)
├── scripts/
│   └── generateSeed.js              # Deterministic Pune Metro seed data generator
├── src/
│   ├── assets/
│   │   └── pune-metro-logo.png      # Bundled logo used in headers
│   ├── components/
│   │   ├── Layout.jsx               # Shared top navigation and simulated-data footer
│   │   ├── commuter/                # Commuter app tabs, booking UI, and Year Wrap
│   │   └── operator/                # Operator charts and Campaign Builder panel
│   ├── config/
│   │   └── carbon.js                # Sourced emission factors and carbonSaved()
│   ├── data/
│   │   └── seed.json                # Generated seed dataset
│   ├── pages/
│   │   ├── BrandPortal.jsx          # /brand route
│   │   ├── CommuterApp.jsx          # /app route
│   │   └── OperatorDashboard.jsx    # /operator route
│   ├── store/
│   │   └── AppStore.jsx             # Context state persisted to localStorage
│   ├── utils/
│   │   ├── booking.js               # Route, interchange, slab fare, and landmarks
│   │   └── metro.js                 # Line tokens, streaks, lapsed & target matching
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── Dockerfile                       # Multi-stage Node build + Nginx (port 8080)
├── nginx.conf                       # SPA fallback routing for React Router
├── vercel.json                      # SPA rewrite configuration for Vercel
├── SPEC.md                          # Prototype specification
└── package.json
```

## Deployment

### Google Cloud Run

Live service URL: https://metro-mitra-179387619998.us-central1.run.app/

The repository includes `Dockerfile`, `nginx.conf`, and `.dockerignore` configured for Cloud Run (listening on port `8080` with SPA fallback routing):

```bash
gcloud run deploy metro-mitra \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 0 \
  --max-instances 2 \
  --memory 256Mi \
  --cpu 1
```

### Vercel

Connect the repository to Vercel using the default Vite settings (`npm run build`, output directory `dist`). `vercel.json` handles client-side route rewrites.

## Data Disclaimer

All rider profiles, trips, offers, redemptions, and QR tickets in this prototype are simulated on real Pune Metro station names. Carbon savings are estimates based on published Indian urban transport emission benchmarks listed in `src/config/carbon.js` and surfaced directly in the app.
