# Pune Metro Rewards Platform: Prototype Build Doc

*3-hour web prototype, built with Google Antigravity. Covers Purple, Aqua and Pink lines.*

## 1. What we are building

A ridership growth and loyalty platform for Pune Metro. The operator is the customer, the commuter is the user.

**Three surfaces, one shared state, no backend:**

- `/app`: commuter app (mobile-width frame). Trips, carbon impact, rewards wallet, year wrap.
- `/operator`: operator dashboard with campaign builder.
- `/brand`: tiny portal for local shops to submit an offer.

**The one loop the demo must prove:** operator launches a campaign, commuter sees it in the wallet, commuter redeems it, operator dashboard updates.

**Pune context to bake in:**

- Purple (PCMC to Swargate) and Aqua (Vanaz to Ramwadi) are run by Maha-Metro. Pink (Line 3, Maan-Hinjewadi to Civil Court) is run by a separate operator, PITCMRL (Tata-Siemens). The platform is the shared rewards layer across both.
- Pink Line opened on 4 November 2026 and is still ramping up, so adoption is the operator's problem right now.
- Hinjewadi commutes are directional (towards Hinjewadi in the morning, back in the evening). Reverse-direction and off-peak offers make sense.
- Chat/community is **not built**. It appears only as a "coming soon" tab.

**Honest framing for the demo:** all trip data is simulated on real station names. Carbon numbers are estimates with stated assumptions.

## 2. How to work with Antigravity

Antigravity is an agent-first IDE. It has two main windows: the **Editor** (a VS Code-style editor) and the **Agent Manager**, where you start tasks and watch agents work. Agents produce **Artifacts** such as a task list, an implementation plan, screenshots and a walkthrough, so you can review the work without reading raw logs. You can comment on an artifact and the agent folds your feedback in. Antigravity was in public preview at the time of writing and comes with a free model quota, so check the current limits and UI labels in your install; they may differ from this doc.

**Working method (follow this for every checkpoint):**

1. Open the project folder in Antigravity, then go to Agent Manager and start a **New Task** in that workspace.
2. Use **Planning mode** for CP0, CP1 and CP5 (anything with structure or shared state). Use **Fast mode** for small visual fixes in CP6.
3. Paste the checkpoint prompt. **Read the implementation plan artifact before approving.** Reject plans that add a backend, a database or auth.
4. Let the agent run. Open its browser verification or walkthrough artifact and check the "Done when" line yourself.
5. **Commit to git after every checkpoint.** If a later task breaks things, you can roll back in seconds.
6. Run **one task at a time**. Parallel agents editing the same state file will conflict, and you have only 3 hours.
7. If an agent goes off track, don't argue in a long thread. Stop it, tighten the prompt, and restart the task.

**Time-savers:**

- Keep a `SPEC.md` in the repo root (section 3) and tell every prompt to read it first. That keeps the agent consistent across tasks.
- Use `@` mentions to attach files such as `@SPEC.md` and `@src/data/seed.json` for context.
- Ask for **small diffs**: "change only X, don't refactor."

## 3. Files to create before you start

Create these two files by hand (or paste into the first agent task). They keep every later prompt short.

### 3.1 `SPEC.md`

```
# Pune Metro Rewards Platform: SPEC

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
```

### 3.2 Antigravity workspace rule (optional but helpful)

In Antigravity's customization/rules area, add a workspace rule with:

```
Always read SPEC.md before planning. Never add a backend, database, or auth.
Keep changes minimal and scoped to the task. After changes, run the dev server and verify in the browser.
Never hardcode dashboard numbers; derive them from the store.
```

## 4. Data spec

Use this so CP1 produces something grounded. **Verify station names against the official Maha-Metro and PITCMRL maps before the demo**, since the lists below are from memory and Pink Line stations were still opening in phases.

**Lines and stations**

- **Purple (Maha-Metro):** PCMC, Sant Tukaram Nagar, Bhosari (Nashik Phata), Kasarwadi, Phugewadi, Dapodi, Bopodi, Khadki, Range Hill, Shivajinagar, Civil Court, Budhwar Peth, Mandai, Swargate.
- **Aqua (Maha-Metro):** Vanaz, Anand Nagar, Ideal Colony, Nal Stop, Garware College, Deccan Gymkhana, Chhatrapati Sambhaji Udyan, PMC, Civil Court, Mangalwar Peth, Pune Railway Station, Ruby Hall Clinic, Bund Garden, Yerawada, Kalyani Nagar, Ramwadi.
- **Pink (PITCMRL):** Maan-Hinjewadi (Megapolis Circle side) to Civil Court. Paste the official list of 23 stations and mark any not yet open as `active: false`.
- **Interchanges:** Civil Court (Purple, Aqua and Pink end), Shivajinagar (Purple, with the Pink link).

**Rider personas (about 150 riders, 60 to 90 days of trips)**

- *Hinjewadi IT commuter* (about 35%): Pink Line, weekday peak, towards Hinjewadi in the morning and back in the evening. Some transfer at Civil Court.
- *PCMC to Swargate office-goer* (about 30%): Purple, regular weekday peak.
- *Student* (about 20%): Aqua near Deccan and Garware College, off-peak and irregular.
- *Occasional rider* (about 15%): weekends, Railway Station and Bund Garden.
- Include about 20% **lapsed** riders (no trip in the last 14+ days).

**Mode before metro** (for carbon): two-wheeler, car, auto, PMPML bus. Weight two-wheelers highest overall and cars higher for Hinjewadi riders.

**Schema (`src/data/seed.json`)**

- `stations`: `{id, name, line, operator, active, isInterchange}`
- `riders`: `{id, name, persona, modeBefore, points, joinedAt}`
- `trips`: `{id, riderId, from, to, timestamp, peak (bool), direction}`
- `offers`: `{id, brand, station, discountPct, createdBy (operator|brand), validFrom, validTo, target, pointsCost}`
- `redemptions`: `{id, riderId, offerId, timestamp}`
- `campaigns`: `{id, operator, station, discountPct, window, target, status}`

**Offers:** 6 to 8 fictional brands near real station areas (cafés around Deccan, food courts near Hinjewadi, market vendors near Swargate, and so on). Mark them clearly as fictional.

**Carbon config (`src/config/carbon.js`):** grams CO₂ per passenger-km for two-wheeler, car, auto, bus and metro. Use published factors, cite the source in a code comment for each, and show the factors in the app. Carbon saved per trip = distance × (factor of previous mode minus metro factor). Pink Line has a solar-power angle, so keep a field in the config where you can adjust the metro factor per line if you want to show that.

## 5. Checkpoints and prompts

Paste each prompt into a New Task in Agent Manager. Replace nothing unless told to.

### CP0: Setup (0:00 to 0:15)

**Goal:** a running skeleton with three routes and the design system.

```
Read @SPEC.md. Scaffold a Vite + React project with Tailwind, React Router and Recharts.
Create routes /app, /operator and /brand, each with a placeholder page and a shared top nav.
Create the AppStore context (persisted to localStorage) as an empty shell.
Set up the Tailwind theme with the colour tokens from SPEC.md and the Inter font.
/app renders inside a 390px-wide phone-style frame centered on desktop.
Add a footer tag on every page: "Simulated data".
Run the dev server and verify all three routes load in the browser.
```

**Done when:** three routes render, nav works, colours match the line colours. **Commit:** `cp0 scaffold`.

### CP1: Simulated Pune data (0:15 to 0:40)

**Goal:** one seed file that drives everything.

```
Read @SPEC.md. Write a Node script scripts/generateSeed.js that outputs src/data/seed.json.
Schema and personas are as follows: [paste section 4 from this doc: lines and stations, personas,
mode-before-metro weights, and schema].
Generate about 150 riders with 60-90 days of trips each, realistic by persona:
Hinjewadi IT commuters ride Pink in the morning towards Hinjewadi and back in the evening;
students ride Aqua off-peak; about 20% of riders are lapsed (no trip in the last 14+ days).
Also generate 6-8 fictional brand offers near real station areas, and a handful of past redemptions.
Create src/config/carbon.js with emission factors per mode (g CO2 per passenger-km), a source comment
for each factor, and a helper carbonSaved(trip, modeBefore).
Load the seed into AppStore on first run.
Print a summary (rider count, trip count, trips per line) in the terminal.
```

**Done when:** `seed.json` exists, the summary looks sensible (Pink skews to peak and directional trips), and the store loads it. **Commit:** `cp1 seed data`.

### CP2: Commuter core (0:40 to 1:20)

**Goal:** a rider can see stats and redeem an offer.

```
Read @SPEC.md and @src/data/seed.json. Build the /app commuter experience with a rider switcher
(dropdown in the phone frame header, for demo only) and bottom tab navigation:
1. Home: trips this month, current streak, points balance, CO2 saved, and a "Line 3 explorer"
   badge for riders who have taken at least one Pink Line trip.
2. Trips: list of trips with line-coloured chips.
3. Carbon: total CO2 saved, a Recharts chart over time, and an Assumptions line listing the factors used.
4. Rewards: points, available offers, and a Redeem button that deducts points, records a redemption
   in the store, and shows a code.
5. A disabled "Community (coming soon)" tab with a one-line description.
All numbers must be derived from the store. Verify in the browser by switching riders and redeeming an offer.
```

**Done when:** switching riders changes every number, and redeeming deducts points and shows a code. **Commit:** `cp2 commuter core`.

### CP3: Year wrap (1:20 to 1:35)

**Goal:** a story-style recap.

```
Read @SPEC.md. Add a "Wrap" entry on the commuter Home that opens a swipeable, story-style flow
of 6 full-screen cards for the selected rider: total trips, favourite line and station, busiest day,
CO2 saved, rider rank (percentile among all riders), and lines ridden
(a rider who used all three lines gets a "Pune Metro Completionist" card).
Use the line colours as card backgrounds. Add dots for progress and tap/swipe navigation.
All values computed from the store.
```

**Done when:** the wrap plays end to end for two different riders with different results. **Commit:** `cp3 wrap`.

### CP4: Operator dashboard (1:35 to 2:15)

Note the gap from 1:35 to 1:20: you can use the spare 15 minutes as buffer for CP2 or CP3 overruns.

```
Read @SPEC.md. Build /operator with an operator switcher (Maha-Metro / PITCMRL / All lines) that filters everything.
Sections:
1. KPI row: active riders (trip in last 14 days), trips this month, retention rate, redemptions.
2. Charts (Recharts): ridership by day, peak vs off-peak split, ridership by line,
   direction split at peak (towards vs away from Hinjewadi on Pink), and a ranked list of
   underperforming stations.
3. Pink Line adoption panel: first-time Pink riders per week and how many came from Purple/Aqua riders.
4. Lapsed riders: count and list of riders with no trip in 14+ days.
5. Total CO2 saved across riders, labelled "ESG-ready", with the assumptions link.
No hardcoded numbers; everything derived from the store.
```

**Done when:** every number changes when you change the operator filter, and none are hardcoded. **Commit:** `cp4 operator dashboard`.

### CP5: Campaign builder and brand portal, closing the loop (2:15 to 2:40)

```
Read @SPEC.md. Add to /operator a Campaign Builder form: operator, line or station,
discount %, time window, and target (off-peak riders / reverse-direction riders / lapsed riders / new Pink Line riders),
with a Launch button. Launching adds a campaign and a matching offer to the store.
Add /brand: a minimal form (brand name, discount %, nearest station) that adds an offer to the store.
Offers must appear in the commuter Rewards tab for riders who match the target
(for example, lapsed riders see lapsed-targeted offers).
Redeeming an offer must increase the redemption count and campaign performance on /operator immediately.
Verify the full loop in the browser: launch -> see in /app -> redeem -> dashboard updates.
```

**Done when:** you can run the loop live in under 60 seconds, with no refresh. **Commit:** `cp5 campaign loop`.

### CP6: Polish, deploy, rehearse (2:40 to 3:00)

```
Fast pass only, no refactors: add empty and loading states, fix mobile frame overflow,
make sure line colours are consistent, and confirm the "Simulated data" tag shows on every page.
Then prepare the project for Vercel deployment (build command, output directory) and run a production build to confirm it passes.
```

Deploy to Vercel, open the live URL, and run the full loop once on the deployed version.

## 6. Demo script (3 minutes)

1. **Problem (20s):** Pune now has three metro lines and two operators, but no shared way to reward riders, understand why they drop off, or earn non-fare revenue. Pink Line is a month old and needs adoption.
2. **Operator view (40s):** show the dashboard with the operator switcher. Point out the Pink adoption panel, the peak direction split and the lapsed riders.
3. **Launch (30s):** create the campaign "Reverse-direction Pink Line riders get 20% off, off-peak."
4. **Commuter (40s):** switch to a Hinjewadi rider, show the offer in the wallet, redeem it.
5. **Back to operator (20s):** the redemption count moves.
6. **Wrap and carbon (20s):** show the wrap and the assumptions line.
7. **Roadmap (10s):** the Community tab, with line-wise rooms for verified riders and an AI issue feed for operators.

Say out loud: data is simulated, carbon is an estimate with stated assumptions.

## 7. If you fall behind, cut in this order

1. Share button on the wrap
2. Brand portal (let the operator add brand offers directly)
3. Trip history screen
4. Underperforming stations chart

**Never cut:** the campaign to redeem to dashboard loop, the operator switcher, and the carbon assumptions line.

## 8. Common problems with agent-driven builds

- **Agent adds a backend or auth:** reject the plan and re-prompt with "no backend, no database, no auth; see SPEC.md."
- **Hardcoded dashboard numbers:** ask the agent to "search for literals in /operator and replace them with store-derived values."
- **Seed data looks unrealistic:** adjust the persona weights in the prompt and regenerate, instead of editing JSON by hand.
- **State out of sync between /app and /operator:** make sure both read from the same AppStore and that it writes to localStorage on every change.
- **Agent loops on a bug:** stop it, paste the exact error and the file name, and ask for the smallest fix.
- **Running out of quota:** switch to Fast mode for minor fixes and save Planning mode for CP1 and CP5.

## 9. Final checklist

- [ ] Three routes work on the deployed URL
- [ ] Loop works end to end without refresh
- [ ] Operator switcher filters all dashboard numbers
- [ ] Carbon assumptions visible
- [ ] "Simulated data" tag on every page
- [ ] Station names checked against the official maps
- [ ] Community tab labelled as roadmap
- [ ] Demo rehearsed twice
