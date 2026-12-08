# AftrTaste

AftrTaste is a small film Journal prototype built with Next.js, TypeScript, and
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
- Save films to a Watchlist, mark them watched, set a current half-star rating,
  like them, and organize them into custom Lists.
- Log multiple dated Journal entries for a film, with an optional half-star
  rating and review; entries can be edited or deleted.
- Library data is stored in this browser's `localStorage`; older Watchlist and
  Journal data is migrated when the library is next updated. No account or
  database is used.
- Edit the film catalog in `src/data/films.ts`.

Run `npm run lint` and `npm run build` to check the project.
