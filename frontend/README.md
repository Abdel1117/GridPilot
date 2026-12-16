# GridPilot — frontend

Landing page, sign-up and cookie banner, FR / EN. Next.js 16 (App Router), React 19 + TypeScript, `next-intl` for translations, `motion` for animations, Nocturne design tokens.

## Getting started

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. You are redirected to `/fr` or `/en` based on your browser language.

The sign-up form needs the API: run `docker compose up -d backend` from the root. With `npm run dev`, Next.js forwards `/api` to `API_URL`, `http://127.0.0.1:8000` by default. Behind nginx, `/api` never reaches Next.js.

## Structure

```
app/
  globals.css                 Nocturne import + layout classes + keyframes
  [locale]/
    layout.tsx                <html lang>, i18n provider, cookie banner, flux cursor
    page.tsx                  Landing page — assembles the sections
    signup/page.tsx           Sign-up page
components/
  layout/                     Header, Footer, LanguageSwitcher
  sections/                   One file per landing section
    Hero · SourceBand (+ logo ticker) · EnergyFlow · SavingsCalculator
    PlatformBento · CostOfWaiting · HowItWorks · StatBand
    UseCases · Proof · Comparison · Faq · FinalCta
  effects/                    Reveal · CountUp · BlurText · SpotlightCard · FluxCursor
  signup/SignupWizard.tsx     4-step form
  ui/                         ImageSlot · SectionHeading
  CookieBanner.tsx
i18n/                         routing (fr, en), request config, navigation helpers
messages/                     fr.json · en.json — all copy lives here
lib/                          api.ts (calls to the backend) · format.ts (€, %, t per locale) · savings.ts (calculator model) · consent.ts (cookie choice)
styles/nocturne.css           Design-system tokens and component classes
proxy.ts                      Language detection and redirects
```

## Translations

- All copy lives in `messages/fr.json` and `messages/en.json`, with the same keys in both files.
- Default language: `fr` (`i18n/routing.ts`). To add a language: add it to `locales` and create `messages/<code>.json`.
- Amounts and percentages are formatted per language in `lib/format.ts`: "€24,480" / "24 480 €", "€210k" / "210 k€".

## Animations

- `Reveal`: cards fade in and rise into place on scroll, 0.2s apart.
- `CountUp`: counts from 0 on first view.
- `BlurText`: headline words appear one by one.
- `SpotlightCard`: light follows the pointer.
- `FluxCursor`: trail behind the cursor.
- All animations are switched off when the visitor has "reduce motion" enabled. The cursor effect is off on touch screens.

## To do before launch

- Images: add files to `public/images/` and `public/logos/`, then pass `src` to `ImageSlot` (arrays `IMAGES` in `UseCases.tsx`, `LOGOS` in `SourceBand.tsx`, hero image in `Hero.tsx`).
- Figures: the customer results (−18 %, 62 t, 41 t) and the calculator rates (`lib/savings.ts`) are placeholders. Replace them with real pilot data. The 5-year chart assumes +8 %/yr.
- Sign-up creates real accounts, but there is no login page or dashboard yet: "Sign in" leads nowhere. See also "Before production" in `backend/README.md`.
- Cookies: before loading analytics, call `readConsent()` from `lib/consent.ts` and listen for the `gp:consent` event. Don't read `localStorage` directly: a choice expires after 6 months.
- "Talk to us" / "Book a demo" CTAs: set the real destinations (`FinalCta.tsx`, `Hero.tsx`).
- Legal pages (privacy, terms) linked from the footer and the cookie banner.
