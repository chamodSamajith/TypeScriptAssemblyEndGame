# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Movie Watchlist: a small React + TypeScript learning app (search OMDb, save/edit a local watchlist) built to exercise a checklist of modern React/TS patterns.

## Commands

```bash
npm run dev     # Vite dev server (the app), http://localhost:5173
npm run api     # json-server (local watchlist store), http://localhost:4000 — run alongside dev
npm run lint
npm run test
npm run build
```

Requires `.env` (copy from `.env.example`) with `VITE_OMDB_API_KEY` and `VITE_API_URL` set before search/detail work.

## Non-negotiable rules

- Never use `any`. `@typescript-eslint/no-explicit-any` is an ESLint error.
- Never use `@ts-ignore`/`@ts-expect-error`. Never use `as` without a same-line comment justifying it.
- All external API data (OMDb) must be Zod-parsed and mapped to internal types before it touches app state or components.
- All API calls go through `request<T>` (`src/api/client.ts`); never call `axios` directly, and never let a raw `AxiosError` escape that file — rethrow as `ApiError`.
- Every mutation that writes a resource must invalidate that resource's TanStack Query key in `onSuccess`. Reference the shared key object (e.g. `watchlistKeys`) — never hand-type a key array.
- Reducers with discriminated-union action types must end their `switch` with an exhaustive `never` check.
- Keep files under ~150 lines; split rather than grow a file past that.

Full spec: docs/SPEC.md. Conventions: docs/BEST_PRACTICES.md
