# YieldSense — Frontend

AI-powered crop yield forecasting and advisory for African smallholder farmers.
Built at Carnegie Mellon University Africa.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

The backend must be reachable at `NEXT_PUBLIC_API_BASE_URL` (defaults to
`http://localhost:8000`). Copy `.env.example` to `.env.local` to override.

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=YieldSense
NEXT_PUBLIC_DEV_OTP=123456
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with fast refresh |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (next/core-web-vitals) |
| `npm run typecheck` | `tsc --noEmit` |

## Routes

| Route | Purpose |
|---|---|
| `/` | Landing page — savanna hero, features, how-it-works |
| `/signup` | Four-step onboarding wizard |
| `/verify` | Six-digit OTP confirmation (dev OTP: `123456`) |
| `/login` | Email or phone login, time-of-day greeting |
| `/dashboard` | Farm command centre — stats, forecast, crops, recent chats |
| `/chat`, `/chat/[conversationId]` | Three-column AI advisory interface |
| `/profile` | Edit farm details, manage crops, delete account |

Everything under `/dashboard`, `/chat` and `/profile` is behind an auth guard
(`AppShell`) that redirects to `/login` once the persisted store rehydrates.

## Architecture

```
src/
├── app/                    App Router — (auth) and (app) route groups
├── components/
│   ├── weather/            WeatherCanvas, WeatherBadge, WeatherIcon
│   ├── crops/              CropGrowthAnimation, SeasonTimeline, YieldScoreRing, CropCalendarWheel
│   ├── chat/               ChatBubble, ChatInput, ConversationList, TypingIndicator, ContextPanel
│   ├── ui/                 AfricanPatternBorder, FarmerAvatar, LoadingHarvest, StatCard, …
│   ├── layout/             AppShell, Sidebar, TopBar
│   ├── landing/ auth/ dashboard/ profile/   page-specific sections
├── lib/                    api (axios + refresh), auth, chat, weather, yield, chartData, i18n
├── store/                  Zustand: auth (persisted), chat, weather, locale
├── hooks/                  useAuth, useChat, useWeatherState, useTranslation
└── types/                  api.ts, weather.ts
```

### The weather system

`deriveWeatherState()` reads the farmer's crop calendar — a crop harvesting this
month gives `harvest`, one planting this month gives `rainy` — and falls back to
the hour of day. A weak forecast overrides it to `dry`, and low confidence to
`storm`. That single value drives `<WeatherCanvas />` (a 60-particle canvas field
behind all content), the page tint, badges, and card washes.

### Yield data

The deployed API exposes no yield-records route. `lib/yield.ts` tries
`GET /farmers/{id}/yield-records` first and, when it is absent, builds a
projection from the farmer's own crop profiles and farm area. Projected numbers
are labelled **"Modelled from your crop profiles"** in the UI rather than passed
off as measured history. If the backend adds the endpoint, real records take over
with no frontend change.

### Chat payloads

`chart` and `weather` come back from the AI's `get_yield_analytics` and
`get_weather` tools with dynamic shapes. `lib/chartData.ts` normalises the two
observed forms (row arrays, or parallel `labels`/`values`) and renders nothing
rather than crashing on an unrecognised payload.

## Accessibility & performance

- Every animation checks `prefers-reduced-motion` (JS via `useReducedMotion`,
  CSS via a global media query) and has a static fallback.
- Canvas work is a single `requestAnimationFrame` loop capped at 60 particles,
  paused when the tab is hidden, and DPR-limited to 2.
- Skip link, focus-visible rings, `aria-label`s on icon buttons, `role="alert"`
  on validation errors, keyboard navigation through the combobox and OTP inputs.
- Recharts, Framer Motion and Lucide are import-optimised; the canvas is loaded
  dynamically so it never blocks first paint.

## Notes on the spec

Two deliberate departures from the design brief, both to keep the app working
end-to-end rather than shipping a stub:

- **Lottie** — animations are pure SVG/CSS/Framer Motion instead. No JSON payload
  to download, which matters on the 2G connections this app targets.
- **next-intl** — replaced by a small dictionary in `lib/i18n.ts` with a
  persisted locale store. The EN/SW/FR/HA switcher is live; English is complete
  and the other three carry navigation and landing strings, falling back to
  English per key. Swapping in next-intl later means changing `useTranslation`,
  not the components.
