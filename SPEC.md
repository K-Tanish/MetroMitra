# Metro Mitra (Pune Metro Rewards Platform): SPEC

Stack: Vite + React + Tailwind + Recharts + React Router. No backend, no database, no auth.
State: one React context (AppStore) persisted to localStorage. Seed data from src/data/seed.json.
Routes: /app (commuter, 390px-wide phone frame centered on desktop), /operator, /brand.

Design tokens: Purple #6D3FA3, Aqua #1BA8B8, Pink #E0488B, neutral grays, font Inter.
Every station/line chip uses its line colour. Cards: rounded-2xl, soft shadow.

Operators:
- Maha-Metro: Purple + Aqua
- PITCMRL: Pink
Dashboard has an operator switcher: Maha-Metro / PITCMRL / All lines.

Core loop: operator launches campaign -> appears in commuter wallet -> commuter redeems
(points deducted, code shown) -> operator dashboard redemption count updates.

Rules:
- No hardcoded numbers in dashboards. Compute everything from the store.
- Carbon: all emission factors live in src/config/carbon.js with a source comment per factor.
  The carbon screen always shows an "Assumptions" line listing the factors used.
- All data is simulated. Show a small "Simulated data" tag in the footer of every page.
- Community/chat is NOT built. Only a disabled "Community (coming soon)" tab.
- Do not add dependencies beyond the stack above without asking.
