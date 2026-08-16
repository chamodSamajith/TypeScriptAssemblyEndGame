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

This app needs **two servers** running at once, in two terminals:

```bash
npm run dev   # Vite dev server (the React app), http://localhost:5173
npm run api   # json-server (the local watchlist store), http://localhost:4000
```

The app reads and writes your saved watchlist against `npm run api` (via
`VITE_API_URL`), and searches/looks up movies directly against the real OMDb API (via
`VITE_OMDB_API_KEY`).

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_OMDB_API_KEY` | Your OMDb API key — required for search and the movie detail page. |
| `VITE_API_URL` | Base URL of the local json-server watchlist store. Defaults to `http://localhost:4000` in `.env.example`. |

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
