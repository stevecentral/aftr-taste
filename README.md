# AftrTaste

AftrTaste is a film Journal built with Next.js, TypeScript, and the App Router.
It has a five-film catalog, browser-backed personal library data, and optional
account-backed public profiles and film ratings.

## Run locally

```bash
npm install
Copy-Item .env.example .env.local
```

Create a Supabase project, then set the project URL and publishable key in
`.env.local`. Set `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000` for local
development. In Supabase Auth, enable email/password sign-in and add
`http://localhost:3000/auth/callback` to the allowed redirect URLs.

Apply the checked-in migration in the Supabase SQL Editor:
`supabase/migrations/20261209000000_accounts_public_profiles.sql`.
Alternatively, link the project with the Supabase CLI and run `supabase db push`.

Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If email confirmation is
enabled, confirm the signup email before signing in and claiming a handle.
An authenticated user without a handle can return to `/claim-handle` after
signing in.

## Accounts and public ratings

- Sign up at `/sign-up`, sign in at `/sign-in`, and manage the session at
  `/account`.
- Claim a unique handle using 3–20 lowercase letters, numbers, or underscores.
  Handles are normalized and uniqueness is enforced by Postgres.
- Rate a film on its detail page. Account ratings are independent of Journal
  entries, use integer half-star steps from 1 to 10 in the database, and appear
  on `/u/[handle]`.
- Public profile reads go through views that expose only a handle and the
  film-ID/rating fields needed by the profile. Emails and session data are not
  included.
- Catalog `stableId` values are immutable account/database identifiers.
  Existing `id` route slugs remain unchanged for film URLs and local browser
  data.
- The Supabase publishable key is intended for browser-visible apps. Never put
  a service-role key or other secret in `NEXT_PUBLIC_*` variables or source.

## Browser library data

Watched status, likes, Journal entries, Watchlist, and custom Lists remain in
this browser's `localStorage` under the existing `aftrtaste-library-v1` key.
Signing up or signing in does not import, alter, or publish that data.
Journal-entry ratings remain local and do not create or update an account
rating. Saving or clearing the standalone account rating retains its existing
local watched/Watchlist side effects in the current browser.

Reviews and account storage for Journal, Watchlist, and individual Lists are
not part of this milestone. Edit the five-film catalog in `src/data/films.ts`;
do not change a film's `stableId` after ratings have been stored.

Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` to check the project.
