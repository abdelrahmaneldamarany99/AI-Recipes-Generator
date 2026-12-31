# Architecture

## Request flow

1. `src/App.jsx` mounts `BrowserRouter` and chooses between `RecipeApp`, `Auth`, `Checkout`, and `PageNotFound`.
2. `RecipeApp` checks Supabase configuration. If missing, it renders `SetupGuide`.
3. `Auth` uses `supabase.auth` for sign-up/sign-in and syncs the user into the Zustand store.
4. The ingredient sidebar toggles `ingredients[].isAvail` immutably through `toggleIngredientAvailability`.
5. Recipe generation combines checked ingredient names with free-text input, then calls `recipeAPI.generateRecipe`.
6. `recipeAPI` sends the user's access token to the `generate-recipe` Edge Function, which verifies the session and calls Gemini with a server-side secret.
7. The returned text is parsed by `src/lib/recipeParser.js` into display metadata and a database-ready record.
8. Saved recipes are inserted with `user_id` and read back through RLS-scoped queries.
9. Cart state lives in Zustand; `CartModal` edits quantities and `Checkout` confirms and clears the cart.

## State ownership

- `src/store.js` owns session user, ingredient catalog availability, current view, theme, and cart items.
- `src/lib/env.js` centralizes public environment variables and placeholder detection.
- `src/lib/supabase.js` owns the Supabase client and all recipe API calls.
- `src/lib/recipeParser.js`, `pricing.js`, and `recipeImages.js` are pure helpers kept separate from UI for testing.

## Data model

`profiles` extends Supabase auth users. `recipes` stores `title`, `ingredients` as `text[]`, `instructions`, `image_url`, `cooking_time`, `difficulty`, `servings`, `user_id`, and timestamps. RLS limits recipe access to the owner.

## External services

- Supabase Auth/Postgres: user sessions and recipe persistence.
- Supabase Edge Functions: authenticated Gemini generation and optional SMTP email.
- Unsplash: optional recipe imagery using a public access key.
