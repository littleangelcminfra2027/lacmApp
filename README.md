# LACM Infra

React Native app for **LACM Infra Construction**: a construction marketplace for India that connects customers, workers and contractors, machine owners, suppliers and companies. It ships in seven languages: English, Hindi, Bengali, Marathi, Telugu, Tamil and Gujarati.

## Getting started

Requirements: Node 22.11 or newer, plus the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) for Android and/or iOS.

```sh
npm install
cp .env.example .env   # optional, see "Demo mode" below
npm start              # Metro
npm run android        # in a second terminal
npm run ios            # iOS uses Swift Package Manager; native libraries are picked up on the next build
```

After pulling changes that add a native library (for example Reanimated or NetInfo), run `npm install`, restart Metro with `npm start -- --reset-cache` and build the app again with `npm run android` / `npm run ios`.

### Demo mode

While `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env` are empty, the app runs in demo mode:

- OTP sign-in accepts the code **123456** (a gold notice on the login screen says so).
- Lists come from local sample data.

Add the keys from your Supabase project (Project settings > API) to switch to the real backend. Restart Metro with `npm start -- --reset-cache` after changing `.env`. The SQL for the tables lives in `supabase/migrations`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run lint` | ESLint (React Native config) |
| `npm run format` | Prettier on `src` |
| `npm test` | Jest unit tests |
| `npm run i18n:resources` | Rebuilds `src/i18n/resources.ts` after adding a language file |

## Project structure

Code is organised **by feature**: each part of the app keeps its screens, components, hooks and API calls together, so a feature can grow without touching the others.

```
src/
  app/            App root, providers, startup (bootstrap) logic
  navigation/     Root stack, bottom tabs, typed route params
  features/
    onboarding/   Welcome screen and intro slides
    language/     Language picker, quick-switch sheet, useAppLanguage
    auth/         Phone OTP login, role selection, auth API
    home/         Full and simple customer home
    workers/      Worker data, profile screen and list items
    search/       Worker search with quick filters
    machines/     Machine owner signup: first machine listing
    suppliers/    Supplier signup: shop details
    jobs/         Post a job, My jobs, hiring an applicant
    profile/      Profile and settings
    sites/        My sites, Add a site, Site overview
    labour/       Site attendance, wage tracker, advances
    materials/    Material log, stock left, material received
    expenses/     Site expenses by month, add expense
    reports/      Daily site report with material use
    rentals/      Machines for hire, booking, My bookings, site machines tab
    provider/     Requests inbox, send quote, earnings for providers
    purchases/    Material quote requests, compare quotes, place an order, My material orders
    chat/         One-to-one chat about a job or machine
    network/      Companies, projects and departments across India
    companyAccount/ Company signup, dashboard and posting requirements
    contracts/    A company's work orders, vendor bills and payments
    notifications/ Bell on Home, notification list, opens the screen each one is about
    reviews/      Rate and review finished work
    saved/        Saved workers, machines and suppliers (kept on the phone)
  components/     Shared UI kit (AppText, Button, Card, TextField, ...)
  theme/          Colours, spacing, radius, typography, shadows
  i18n/           i18next setup, language list, one JSON file per language
  services/       Supabase client and storage
  store/          Persisted app state (zustand): preferences and session
  hooks/          Shared hooks
  utils/          Pure helpers (phone numbers, dates, formatting)
  config/         Environment and constants
  types/          Shared types
```

A feature folder looks like this (only the parts it needs):

```
features/auth/
  api/          Talks to Supabase (or demo data). The only place that imports the client.
  hooks/        React Query mutations and queries used by the screens
  components/   UI used only inside this feature
  screens/      One file per screen
  schemas/      Zod schemas for forms
  index.ts      What the rest of the app may import
```

## Conventions

- **Imports:** use `@/` for anything under `src` (`import { Button } from '@/components'`). Import other features only through their `index.ts`.
- **Text:** never hard-code text a user can see. Add an English key to `src/i18n/locales/en.json` and use `t('...')`. Keys are typed, so a typo fails the type check.
- **Styles:** use `StyleSheet.create` with values from `@/theme`. No raw colours or inline styles in screens.
- **Data:** screens get server data through React Query hooks in the feature's `hooks/` folder, which call the feature's `api/` functions. App-wide state that must survive restarts goes in `src/store`.
- **Forms:** React Hook Form with a Zod schema; schema error messages are i18n keys.
- **Navigation:** routes and params are typed in `src/navigation/types.ts`. Which screens exist depends on the session (signed out, signed in without a role, signed in), so users can't reach screens they shouldn't.
- **Animations:** use Reanimated through the presets in `@/theme` (`motion`, `listItemEntering`) and `AnimatedListItem`. Animate only opacity and transforms, so they run on the UI thread and stay smooth on low-end phones. Every preset uses `ReduceMotion.System`, so phones with animations turned off get none.
- **Screen sizes:** lay out with flex, gaps and percentages, never fixed widths for content. Text follows the phone's font size up to 1.35× (`MAX_FONT_SCALE`), button labels and tight table cells shrink to fit, and on tablets the app is a centred column up to 720 dp (`MAX_APP_WIDTH`).

### Checking screen sizes

Jest can't see layouts, so check new screens in the Android emulator on these Device Manager profiles:

1. **Small Phone** (720 × 1280, 320 dpi, about 360 × 640 dp), with Settings > Display > Font size at the largest step.
2. A **Medium Phone** or **Pixel** profile at normal font size.
3. **Pixel Tablet**, or a foldable unfolded, in portrait and landscape.

## Translations

`src/i18n/locales/en.json` is the source. Each other language has its own file with the same keys; any key missing from a language falls back to English. To add a language:

1. Put the translated keys in `src/i18n/locales/<code>.json` (codes are listed in `src/i18n/languages.ts`).
2. Run `npm run i18n:resources`.
3. Run `npm test`. A test checks that every file only uses English keys and keeps the same `{{placeholders}}`.

All non-English text was written without a native speaker's review and should be checked before launch.
