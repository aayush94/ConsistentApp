# May — A Habit Tracker

A quiet, focused tracker for the month of May. Set per-habit targets, log progress with a single tap, and watch the month unfold.

## Features

- **Per-habit goal types** — total count, days completed, or longest streak
- **Daily quick-log** — one-tap `+` button for today
- **Calendar grid** — see the whole month at a glance, tap any day to set a value or write a note
- **Progress bars** — visual % toward each habit's May target
- **Month intention** — set a north-star sentence for the whole month
- **Notes per day** — small dot indicator on days with reflections
- **Local-first** — data lives in `localStorage`, no account needed

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Accept the defaults (Vercel auto-detects Next.js). Click **Deploy**.

Or via CLI:

```bash
npm i -g vercel
vercel
```

## Tech

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS with a custom paper/rust/moss palette
- Fraunces (serif) + Geist (sans) + JetBrains Mono via Google Fonts
- `localStorage` persistence — abstracted in `lib/storage.ts` so swapping to Supabase/Vercel KV later is a matter of replacing `loadState`/`saveState`

## Swapping local storage for cloud later

When you're ready to add sync, the only file that needs to change is `lib/storage.ts`. Replace `loadState()` and `saveState()` with async versions that hit Supabase (or Vercel KV / Postgres), and make `app/page.tsx` await them in the `useEffect`. The shape of `AppState` is already DB-friendly.

## Notes

- May 1, 2026 is a Friday — the calendar grid is hardcoded to that. If you want this for May 2027 or beyond, change `MAY_YEAR` in `lib/storage.ts` and update `firstWeekday` in `components/HabitCard.tsx` (or compute it dynamically).
