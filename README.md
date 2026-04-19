# Vidyut Guard

**Vidyut Guard** is a hackathon-style web application for **detecting electricity theft and distribution imbalance** by comparing **transformer supply** with **aggregated meter consumption**, with **alarm audio**, **India-wide area selection**, **coverage mapping**, and a **browser-local leaderboard** for demos.

> **Stack:** Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Leaflet · Supabase (optional) · Web Audio API

This repository is a **Node.js / npm** project. There is **no** Python `requirements.txt`; dependencies are declared in **`package.json`** and locked in **`package-lock.json`**.

---

## Features

| Area | Description |
|------|-------------|
| **Comparison / Reconciliation** | Ten meter inputs, one transformer supply (kWh), India **city/village** meter groups, real-time loss %, **siren** when loss &gt; 5%, local history log. |
| **Coverage & locations** | OpenStreetMap + Leaflet, settlement markers, optional live GPS, transformer count heuristics. |
| **Leaderboard** | `localStorage` strikes and recent alarms; test chime/siren; demo seed data. |
| **Grid Health** (optional) | Live **Supabase** reconciliation: `transformers.total_supplied` vs sum of `meters.current_consumption`, realtime channel, polling. |

---

## Prerequisites

- **Node.js** ≥ 20  
- **npm** (comes with Node)

---

## Installation

1. **Clone** the repository and enter the project directory:

   ```bash
   git clone <your-repo-url>
   cd vidyut-guard
   ```

2. **Install dependencies** (uses lockfile for reproducible installs):

   ```bash
   npm ci
   ```

   For a fresh install without an existing lockfile, use `npm install` instead.

3. **Environment (optional — for Grid Health only)**  
   Copy the example env file and add your Supabase project values:

   ```bash
   cp .env.example .env.local
   ```

   Set:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   Create these tables (names must match the code):

   - **`transformers`:** `id`, `total_supplied`, `zone_name` (optional)  
   - **`meters`:** `transformer_id`, `current_consumption`  

   Enable **Realtime** on these tables if you want live updates on Grid Health.

---

## Usage

### Development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the app redirects to **`/comparison`**.

### Production build

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

---

## Project structure (overview)

```
├── .env.example          # Template for Supabase public keys
├── .gitignore
├── package.json
├── package-lock.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── tsconfig.json
├── public/               # Static assets
└── src/
    ├── app/              # Next.js App Router routes & layouts
    ├── components/       # UI (Sidebar, map, coverage panel, shadcn-style primitives)
    ├── hooks/            # Alarm hooks (repeating beep, theft siren)
    └── lib/              # Reconciliation, Supabase client, leaderboard, India areas, etc.
```

---

## Security notes

- Use **anon** keys only in `NEXT_PUBLIC_*` variables.  
- Row Level Security (RLS) in Supabase should be configured for production; this demo assumes a trusted hackathon environment.

---

## License

MIT (or replace with your team / organization license before publishing).

---

## Acknowledgements

- Map tiles: [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
