# Movie Watchlist

A small React + TypeScript learning project: search OMDb for movies, save them to a
local watchlist, edit/filter/sort your saved movies. Built to exercise a checklist of
modern React/TypeScript patterns, not to be a feature-complete app.

## Setup

```bash
npm install
cp .env.example .env
# then edit .env and set VITE_OMDB_API_KEY to a real key from https://www.omdbapi.com/apikey.aspx
```

## Running

This app needs **two servers** running at once, in two separate terminals. Start the
API server first, then the dev server:

```bash
# terminal 1
npm run api   # json-server (the local watchlist store), http://localhost:4000

# terminal 2
npm run dev   # Vite dev server (the React app), http://localhost:5173
```

The app reads and writes your saved watchlist against `npm run api` (via
`VITE_API_URL`), and searches/looks up movies directly against the real OMDb API (via
`VITE_OMDB_API_KEY`).

Order isn't strictly required — Vite will start fine either way — but if `npm run api`
isn't running (or hasn't started yet) when you open the Watchlist page, any watchlist
read/write will fail with a connection-refused `ApiError`, since there's no
localStorage or in-memory fallback. Starting the API first avoids that. You can check
whether it's already running with `lsof -iTCP:4000 -sTCP:LISTEN`.

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_OMDB_API_KEY` | Your OMDb API key — required for search and the movie detail page. |
| `VITE_API_URL` | Base URL of the local json-server watchlist store. Defaults to `http://localhost:4000` in `.env.example`. |

## Architecture

Two servers run side by side in dev — there's no shared backend beyond that:

```
Browser (Vite dev server :5173)
  React Router pages (Search / Watchlist / Movie Detail)
        │
        ├─► OMDb API (external, read-only "search movies")
        │        via axios → Zod-validated → mapped to internal types
        │
        └─► json-server (:4000, "npm run api")  ← watchlist data lives here
                 reads/writes db.json on disk
```

- **React 19** — UI components/pages (`src/pages`, `src/components`).
- **react-router-dom** — client-side routing between Search / Watchlist / Movie Detail pages.
- **@tanstack/react-query** — server-state cache/sync layer. `useWatchlist.ts` defines
  the queries (via a shared `watchlistKeys` object), `useWatchlistMutations.ts` defines
  add/update/remove mutations. Every mutation invalidates the relevant query key in
  `onSuccess`, so the list refetches from json-server automatically — no manual state
  syncing.
- **axios** — the actual HTTP client, but only ever called from `src/api/client.ts`'s
  `request<T>()` wrapper, which converts any `AxiosError` into a typed `ApiError`.
  Nothing else in the app calls axios directly.
- **zod** — validates/parses external OMDb API responses at the boundary
  (`src/api/omdb.ts`) before they become app types, so an unexpected OMDb response
  shape can't silently corrupt app state.
- **json-server** — a zero-code fake REST API that treats `db.json` as its database:
  `GET/POST/PATCH/DELETE /watchlist` map directly to reading/writing that file.
- **bootstrap** — CSS styling only.
- **vitest + @testing-library** — unit/component tests.

### Why watchlist edits survive a restart

Watchlist data (including per-item fields like notes/rating) isn't kept in React
state or `localStorage` — it's persisted server-side. Editing a row does:

1. The edit form calls a mutation hook (e.g. `useUpdateWatchlistItem`) →
   `updateWatchlistItem(id, patch)` in `src/api/watchlist.ts`.
2. That sends `PATCH http://localhost:4000/watchlist/{id}` through `request()`.
3. `json-server` updates the matching record and **writes it straight to `db.json`
   on disk**.

So the write path is: **edit → axios PATCH → json-server → `db.json` file**. Stopping
`npm run dev` only kills the React app, which holds no watchlist data itself.
Restarting `npm run api` just re-reads the same `db.json`, so your edits are still
there. TanStack Query's in-memory cache is cleared on every page refresh, but that's
harmless — it just refetches from json-server, which reflects `db.json`. The only way
to actually lose watchlist data is to edit or delete `db.json` directly.

## Other scripts

```bash
npm run lint    # ESLint, with @typescript-eslint/no-explicit-any as an error
npm run test    # Vitest + React Testing Library
npm run build   # tsc -b && vite build — also validates strict mode + noUncheckedIndexedAccess
```

## What I learned — old approach → current approach

| Old approach | Current approach | Why |
|---|---|---|
| Redux/RTK for API data | TanStack Query (`useQuery`/`useMutation`) | Server data isn't really "client state" — Query handles caching, refetching, and invalidation without a store, actions, or reducers for it. |
| axios | A typed `request<T>` wrapper (this build swaps it back to axios under the hood, still wrapped for the same reason) | The wrapper is the actual point: one place to normalize errors into `ApiError` and keep response types explicit, whichever HTTP client sits underneath. |
| Create React App | Vite | CRA is deprecated; Vite starts and rebuilds near-instantly via native ES modules. |
| Formik | Controlled inputs with plain `useState` | For a form this small (one inline edit row), a form library adds more API surface than it saves — `useState` + hand-rolled validation is just as clear. |
| Class components | Function components + hooks | Hooks (`useState`, `useReducer`, `useContext`, custom hooks) replace lifecycle methods and `this` almost everywhere — the one holdout is `ErrorBoundary`, which still has no hook equivalent. |
| PropTypes | TypeScript | Prop shapes are checked at compile time instead of only warning at runtime, and the types are reused for state, API responses, and function signatures too. |
| Tailwind utility classes | Bootstrap utility/component classes | Same idea (compose styling from small classes rather than hand-written CSS) — this build uses Bootstrap instead of Tailwind. |

## Concepts covered

TypeScript: `interface` vs `type`, string literal unions, `Omit`/`Pick`/`Partial`,
`as const`/`readonly`, generics, discriminated unions with exhaustive `switch`/`never`,
type narrowing and a custom type guard, `unknown` over `any` at every boundary, a
custom `ApiError extends Error`, Zod + `z.infer`, typed env vars.

React: typed props/`ReactNode` children, `useReducer` with a discriminated-union
action type, Context + a guarded consumer hook, custom generic hooks
(`useDebounce`, `useLocalStorage`), typed DOM events, controlled inputs, a generic
`<List<T>>` component, `useMemo` for derived filtering/sorting, and a class-based
`ErrorBoundary`.

Data/practices: TanStack Query with typed query keys and mutation invalidation,
runtime validation of external data before it enters app state, mapping OMDb's raw
shape to our own domain types, strict TypeScript (`noUncheckedIndexedAccess`
included), ESLint with `no-explicit-any` as an error, a `@/*` path alias, and a small
Vitest + React Testing Library suite.
