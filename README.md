# Recipe Generator

Recipe Generator is a React SPA for turning a pantry checklist and free-text ingredients into a saved recipe. It uses Supabase for auth and persistence, Supabase Edge Functions for Gemini-powered recipe generation, and optional Unsplash images.

## What it does

- Lets users sign up, sign in, and stay authenticated through Supabase Auth.
- Maintains an ingredient checklist with availability and estimated prices.
- Combines checked ingredients with free-text input and sends them to the `generate-recipe` Edge Function.
- Parses the model response into title, time, difficulty, servings, and instructions.
- Saves generated recipes to Postgres through row-level-security policies.
- Supports a saved-recipe library with view, delete, and clear-all actions.
- Adds generated or saved recipes to a cart and provides a checkout summary page.
- Supports dark mode and responsive layouts for mobile and desktop.

## Stack

- Frontend: React 19, Vite 6, React Router 7, Zustand, Tailwind CSS
- Backend: Supabase Postgres, Auth, Row Level Security, Edge Functions
- AI: Google Gemini called only from the `generate-recipe` Edge Function
- Images: Optional Unsplash API from the browser using a public access key
- Testing: Vitest unit tests for recipe parsing utilities

## Project structure

```text
src/
  components/       React screens and UI components
  lib/              environment, Supabase API, parsing, pricing, image helpers
  store.js          Zustand store for auth, ingredients, view, theme, cart
  App.jsx           router and toast container
supabase/
  migrations/       Postgres schema and RLS policies
  functions/
    generate-recipe Gemini recipe generation endpoint
    recipes/        authenticated recipe CRUD endpoint
    send-email/     optional SMTP email helper
public/             static assets
```

## Environment variables

Copy `.env.example` to `.env.local` for local development:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_UNSPLASH_ACCESS_KEY=
```

`VITE_UNSPLASH_ACCESS_KEY` is optional. Without it, recipes still generate and the UI shows a local fallback image.

Do not put `GEMINI_API_KEY` in frontend variables. It must be configured as a Supabase Edge Function secret:

```bash
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
```

## Local development

```bash
npm install
npm run dev
```

The app shows a setup screen until Supabase environment variables are present.

## Supabase setup

```bash
supabase login
supabase link --project-ref your-project-ref
supabase db push
supabase functions deploy generate-recipe
supabase functions deploy recipes
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
```

For local Supabase:

```bash
npm run supabase:start
npm run db:push
npm run functions:deploy:all
```

The database migration creates `profiles` and `recipes`, enables RLS, and limits recipe reads to the owning user.

## Vercel deployment

The project is a standard Vite app. Vercel should detect it automatically; if needed, use:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

`vercel.json` contains SPA rewrites so routes such as `/checkout` resolve to `index.html`.

Set the same `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and optional `VITE_UNSPLASH_ACCESS_KEY` in the Vercel project settings.

## Useful scripts

```bash
npm run dev          # start Vite dev server
npm run build        # production build
npm run preview      # preview production build
npm run lint         # ESLint
npm test             # Vitest unit tests
npm run setup        # create .env.local scaffold
```

## API surface

Browser code calls Supabase directly for auth and recipe rows. Recipe generation is proxied through an authenticated Edge Function:

```text
POST {SUPABASE_URL}/functions/v1/generate-recipe
Authorization: Bearer <user access token>
apikey: <anon key>
```

Body:

```json
{
  "ingredients": ["chicken", "rice", "tomato"],
  "action": "generate"
}
```

The Edge Function validates the session, limits ingredient count and length, calls Gemini, and returns `{ "recipe": "..." }`.

## Security notes

- Gemini credentials stay server-side in Supabase secrets.
- Recipe rows are scoped by `user_id` in both client queries and RLS policies.
- The anon key is public by design; never commit service-role keys or SMTP passwords.
- Optional email functionality is isolated under `supabase/functions/send-email` and requires SMTP secrets.

## Testing

Current automated coverage focuses on deterministic recipe utilities:

```bash
npm test
```

Covered behavior includes ingredient parsing, separator handling, deduplication, metadata extraction, and recipe record creation.

## Third-party notices

Direct runtime dependencies and their licenses are summarized in `THIRD_PARTY_NOTICES.md`. Edge Functions additionally use Deno standard library modules and `npm:emailjs`.

## License

Unless otherwise specified by the repository owner, this project is proprietary/all rights reserved. Third-party dependency licenses remain governed by their own terms.
