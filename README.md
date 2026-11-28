# ⚡ Stromzeit

**Use electricity when it is cheap and green.** Stromzeit reads Germany's day-ahead electricity prices and the wind and solar forecast from the Bundesnetzagentur's open data (SMARD) and tells you the best time to run your washing machine, dishwasher or charge your electric car. It also estimates whether a balcony solar system (Balkonkraftwerk) pays off.

[![CI](https://github.com/OWNER/stromzeit/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/stromzeit/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-149eca)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)
![License MIT](https://img.shields.io/badge/license-MIT-green)

<p align="center">
  <img src="docs/screenshot-desktop.png" alt="Stromzeit dashboard: current price, renewable share ring, hourly price chart with the best window highlighted, appliance planner and balcony solar calculator" width="760">
  &nbsp;
  <img src="docs/screenshot-mobile.png" alt="Stromzeit on a phone" width="200">
</p>

> **Try it without any setup:** append `?demo` to the URL to use built-in sample data.

## Why this exists

Since 2025 every German electricity supplier must offer a **dynamic tariff**, and smart meters are rolling out. With these tariffs, the price changes every hour: a midday hour full of solar power can cost a fraction of the 18:00 evening peak. The cheap hours are usually also the hours with the most wind and solar power on the grid, so shifting consumption saves money **and** CO₂.

The data to make that decision is public, but nobody looks at a wholesale price chart before starting the dishwasher. Stromzeit turns it into one sentence: _"Washing machine? Best to start at 12:00–14:00."_

## Features

|                              |                                                                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Live day-ahead prices**    | Hourly prices for today, and for tomorrow once the auction results are published (~13:00). Toggle between the exchange price and an estimated retail price.                              |
| **Best-time planner**        | Finds the cheapest (or greenest) window for an appliance's run time, shows the saving vs. starting now, and adds a reminder to your calendar as an `.ics` file.                          |
| **Renewable share and CO₂**  | Wind + solar share of the forecast grid load for every hour, with an estimated carbon intensity.                                                                                         |
| **Balcony solar calculator** | Yield, yearly saving and payback time, including Germany's 800 W feed-in limit.                                                                                                          |
| **German and English**       | Full DE/EN switch, German number formats, remembers your choice.                                                                                                                         |
| **Privacy by design**        | No cookies, no tracking, no backend database. Fonts are self-hosted, so no request goes to Google (see the LG München ruling on Google Fonts).                                           |
| **Accessible**               | Keyboard-navigable chart (arrow keys, Home/End), screen-reader labels, visible focus, colour contrast checked with axe in CI, and all animation turns off with `prefers-reduced-motion`. |
| **Resilient**                | If SMARD is unreachable, the app falls back to realistic sample data and says so, instead of showing an error page.                                                                      |

## Tech stack

- **React 19 + TypeScript (strict)**, built with **Vite**
- **TanStack Query** for fetching, caching and background refresh (every 30 min, refetch after midnight)
- Hand-built **SVG/CSS charts** and animations: no chart library, small bundle (~89 kB gzipped JS)
- **Vitest + Testing Library** for unit and integration tests
- **Playwright + axe-core** for end-to-end and accessibility tests on desktop and mobile
- **ESLint, Prettier** and **GitHub Actions** CI
- Ready for **Vercel** (`vercel.json` includes the API proxy and security headers)

## Getting started

```bash
nvm use          # Node 22
npm install
npm run dev      # http://localhost:5173  (add ?demo for sample data)
```

| Command                           | What it does                                  |
| --------------------------------- | --------------------------------------------- |
| `npm run dev`                     | Dev server with the SMARD proxy               |
| `npm run build`                   | Type-check and production build               |
| `npm test`                        | Unit and integration tests                    |
| `npm run test:coverage`           | Tests with coverage report                    |
| `npm run test:e2e`                | Playwright end-to-end and accessibility tests |
| `npm run lint` / `npm run format` | ESLint / Prettier                             |

Optional environment variables (`.env.local`):

| Variable          | Default  | Purpose                                   |
| ----------------- | -------- | ----------------------------------------- |
| `VITE_SMARD_BASE` | `/smard` | Base URL of the SMARD proxy               |
| `VITE_DATA_MODE`  | `live`   | Set to `sample` to always use sample data |

## Architecture

```
src/
├── api/          SMARD client (weekly chunk loading, merging) and sample data
├── domain/       Pure, framework-free logic: planner, prices, CO₂, solar, time zones, .ics
├── hooks/        useGridData (TanStack Query), useNow
├── i18n/         Typed DE/EN dictionaries and provider
├── components/   Dashboard, PriceChart, Planner, SolarCard, …
└── styles/       Design tokens and global styles
e2e/              Playwright tests incl. axe accessibility scan
```

**Data flow:** `useGridData` → `fetchGridSlots` loads three SMARD series in parallel (price, wind + solar forecast, load forecast) → `buildSlots` joins them into hourly `HourSlot`s → the dashboard derives everything else (price levels, best window, CO₂ saving) with pure functions from `domain/`.

### Design decisions

- **Business logic is pure TypeScript.** Everything in `domain/` is framework-free and unit-tested, including daylight saving time switches. React components only render.
- **German time, always.** The market runs on Europe/Berlin time, so all hours are computed with `Intl` in that time zone, whatever the user's device is set to.
- **Relative price levels.** "Cheap" and "expensive" are the lower and upper third _of that day_, not fixed thresholds, so the colours stay meaningful when the market moves.
- **Proxy instead of CORS hacks.** The browser calls `/smard/*`, which the Vite dev server and Vercel forward to smard.de. No API key, no backend code.
- **Graceful degradation.** Renewable data is optional: if the forecast series fail, prices still work. If prices fail, sample data keeps the app usable and a banner explains why.
- **Calendar file instead of push notifications.** An `.ics` reminder works on every phone without a service worker, push server or permission prompt.

### How the numbers are estimated

- **Retail price** = (exchange price + ~20 ct/kWh grid fees, taxes and levies) × 1.19 VAT. Real tariffs vary by region and supplier.
- **Renewable share** = forecast wind + solar generation ÷ forecast grid load (SMARD filters 5097 and 411).
- **CO₂ intensity** ≈ (1 − renewable share) × 650 g/kWh, an average for the rest of the German mix.
- **Balcony solar** uses 850 kWh per kWp and year, 65 % self-consumption, and models the 800 W inverter limit.

These are deliberately simple and transparent estimates, documented in `src/domain/` with their assumptions.

## Data source

Electricity market data: [SMARD.de](https://www.smard.de), Bundesnetzagentur, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). API documentation: [smard.api.bund.dev](https://smard.api.bund.dev).

## Roadmap

- 15-minute resolution (the day-ahead market moved to quarter-hour products in 2025)
- Installable PWA with offline cache
- Custom appliances (run time and kWh)
- Compare with your own tariff via a tariff API

## License

MIT
