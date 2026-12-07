# AftrTaste

AftrTaste is a small film diary prototype built with Next.js, TypeScript, and
the App Router.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## First version

- Browse, search, and sort the film catalog at `/films`; each film has a detail
  page.
- Save films to a watchlist and log dated journal entries with optional
  half-star ratings.
- Watchlist and journal data are stored in this browser's `localStorage`; no
  account or database is used.
- Edit the film catalog in `src/data/films.ts`.

Run `npm run lint` and `npm run build` to check the project.
