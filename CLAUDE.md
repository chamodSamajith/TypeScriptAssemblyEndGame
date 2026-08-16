# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Movie Watchlist app built as a learning exercise: search OMDb for movies, save
them to a local watchlist, edit/filter/sort saved entries. The point of the project
is to deliberately exercise a checklist of modern React + TypeScript patterns in as
small an app as possible — it is not meant to grow into a feature-complete product.
Prefer explicit, readable code with comments explaining *why* a pattern is used over
terser alternatives.

## Commands

This app needs **two servers** running at once, in two terminals:

```bash
npm run dev     # Vite dev server (the React app), http://localhost:5173
npm run api     # json-server (local watchlist store, backed by db.json), http://localhost:4000
```

```bash
npm run lint     # ESLint, type-aware rules, @typescript-eslint/no-explicit-any is an error
npm run test     # Vitest + React Testing Library (jsdom), run once
npx vitest       # watch mode
npx vitest run path/to/file.test.ts   # single test file
npm run build    # tsc -b && vite build — also validates strict mode + noUncheckedIndexedAccess
```

Before search/detail pages work, copy `.env.example` to `.env` and set
`VITE_OMDB_API_KEY` to a real key from https://www.omdbapi.com/apikey.aspx (new keys
require clicking an email activation link before they work). `.env` is gitignored;
`src/api/watchlist.ts` throws a clear startup error if `VITE_API_URL` is unset rather
than letting a malformed request fail confusingly deep in a component.

## Architecture

- **Two independent data sources**, both accessed through TanStack Query:
  - OMDb (`src/api/omdb.ts`) — read-only, real external API, hit directly from the
    browser with the API key. Raw OMDb responses are Zod-validated then mapped to
    internal `Movie`/`MovieDetail` types (`src/types/movie.ts`) via `mapOmdbToMovie`/
    `mapDetailToMovieDetail`. OMDb returns `Response: "False"` with HTTP 200 on
    failure (no error status code), so `isOmdbError` is a custom type guard used to
    catch that case instead of relying on HTTP status.
  - The watchlist (`src/api/watchlist.ts`) — CRUD against a local `json-server`
    instance (`db.json`, started via `npm run api`), representing "our" backend.
- **`src/api/client.ts`** is the single choke point for both: a generic
  `request<T>(url, config?)` wrapping an axios instance, and `ApiError extends Error`
  that all axios errors get normalized into. New API calls should go through this
  rather than calling axios directly, so error shapes stay consistent.
- **Query keys**: `watchlistKeys` in `src/hooks/useWatchlist.ts` is the single source
  of truth for the watchlist query key; mutations in
  `src/hooks/useWatchlistMutations.ts` invalidate via that same key object rather than
  a hand-typed array, so cache invalidation can't drift out of sync with the key used
  to fetch.
- **Filters/sort state** for the watchlist page lives in
  `src/context/FiltersContext.tsx`: `useReducer` with a discriminated-union action
  type and an exhaustive `switch`/`never` fallback (not `useState`, so the pattern
  gets exercised) — read this file as the canonical example before adding a new
  action type elsewhere. The provider wraps only `WatchlistPage`, not the whole app.
- **`src/components/ui/`** holds generic, presentation-only primitives (`List<T>`,
  `Input`, `Select`, `Button`, `Spinner`, `EmptyState`, `ConfirmModal`); page/feature
  components (`MovieCard`, `WatchlistRow`, `WatchlistRowEditForm`) compose these
  rather than duplicating markup. `List<T>` is the one generic component in the app —
  reuse it for any new list rendering instead of writing a bespoke `.map()`.
- **`ErrorBoundary`** (`src/components/ErrorBoundary.tsx`) is the app's one class
  component — kept because there is still no hook equivalent for
  `getDerivedStateFromError`/`componentDidCatch`. It wraps `<Routes>` in `App.tsx`.
- **Styling** is Bootstrap (CSS + JS bundle imported in `main.tsx`, not
  `react-bootstrap`) — compose Bootstrap utility/component classes rather than adding
  custom CSS. The delete-confirmation flow uses `ConfirmModal` (a Bootstrap modal
  driven by React state), not `window.confirm`. Dark mode is a `data-bs-theme`
  attribute toggled in `Layout.tsx` and persisted via `useLocalStorage`.
- **Path alias**: `@/*` resolves to `src/*` (configured in both `tsconfig.app.json`
  and `vite.config.ts` — keep them in sync if it ever changes).
- **Strict TypeScript** is on (`strict`, `noUncheckedIndexedAccess`,
  `noImplicitReturns`) and `@typescript-eslint/no-explicit-any` is an ESLint error —
  use `unknown` and narrow (Zod parsing, type guards) at any external-data boundary
  instead of `any` or unchecked casts.
