# Best Practices

Conventions this project must follow. Imperative — treat every line as a rule, not a suggestion.

## Naming

- Name files after their default export: `MovieCard.tsx` exports `MovieCard`, `useDebounce.ts` exports `useDebounce`.
- Use PascalCase for components and types, camelCase for functions/variables/hooks, SCREAMING_SNAKE_CASE for module-level constants (`WATCH_STATUSES`).
- Prefix every custom hook with `use`, even internal ones not exported outside their module.
- Suffix discriminated-union action types with `Action` (`FiltersAction`), reducer functions with `Reducer` (`filtersReducer`).
- Never abbreviate domain terms (`WatchlistItem`, not `WLItem`). Do abbreviate only well-known API terms already in the wire format (`imdbID`).

## File layout

- One component per file. Split a file once it exceeds ~150 lines — pull subcomponents or logic into siblings (`WatchlistRow.tsx` / `WatchlistRowEditForm.tsx` is the reference split).
- Group by kind, not by feature: `api/`, `components/`, `components/ui/`, `context/`, `hooks/`, `pages/`, `types/`. Put generic, presentation-only primitives in `components/ui/`; feature components compose them.
- Colocate a test next to the file it covers (`useDebounce.ts` + `useDebounce.test.ts`), not in a separate `__tests__` tree.
- Import via the `@/*` alias from anywhere outside the current directory. Never use `../../..` chains.

## `interface` vs `type`

- Use `interface` for object shapes that describe props, state, or anything that might be extended (`interface Props`, `interface FiltersState`).
- Use `type` for unions, intersections, mapped/derived types, and function signatures (`type WatchStatus = 'planned' | ...`, `type NewWatchlistItem = Omit<...>`).
- Never use `type` for a plain object shape when `interface` would do — this project standardizes on `interface` there so extension is always possible later.

## The `any` / `as` / `@ts-ignore` ban

- Never write `any`. `@typescript-eslint/no-explicit-any` is an ESLint error, not a warning — fix the type, don't suppress the rule.
- Never use `@ts-ignore` or `@ts-expect-error` to silence a type error. If the type is genuinely wrong, fix the type; if the error is a real bug, fix the bug.
- Treat all external data (API responses, `JSON.parse`, `localStorage`) as `unknown` and narrow it — via a Zod schema or a type guard — before using it as a typed value.
- A cast with `as` is a last resort, never a first move. Every `as` in the codebase must carry a comment on the same or preceding line explaining why a narrower type couldn't be inferred (see the `as WatchStatus | 'all'` casts in `WatchlistPage.tsx` for the pattern). An uncommented `as` is not acceptable.
- Never use `as unknown as T` to force an unrelated type through. That is exactly the pattern this rule exists to prevent.

## Error handling

- Every API call goes through `request<T>` in `src/api/client.ts`. Never call `axios` directly from a component, hook, or page.
- Never let a raw `AxiosError` (or any other library-specific error) escape `src/api/client.ts`. Catch it there and rethrow as `ApiError`.
- Catch and handle errors at the point that has enough context to show the user something useful (a query's `error` state, a mutation's `onError`) — don't swallow errors silently with an empty `catch {}`.
- `ApiError` carries `status` and `info` for a reason — use them to distinguish "not found" from "network failure" from "validation failure" in UI copy, don't collapse every failure into one generic message.

## TanStack Query key conventions

- Define query keys once, as a typed const object per resource (see `watchlistKeys` in `src/hooks/useWatchlist.ts`), never as an inline array literal at the call site.
- Every mutation that changes a resource must invalidate that resource's key object in `onSuccess` — never leave the cache stale after a write.
- Never hand-type a query key array in a component. Import the key object and reference it, so a key can never drift between the query that reads it and the mutation that invalidates it.
- Wrap fire-and-forget `invalidateQueries` calls in `void` rather than leaving a floating promise.

## Zod validation at the boundary

- Every response from an external API (OMDb) must be parsed with a Zod schema before any part of it is read. Never index into a raw `axios`/`fetch` response body directly.
- Derive TypeScript types from schemas with `z.infer`, not by hand-writing a parallel interface that can drift from the schema.
- Map validated external shapes to internal domain types (`Movie`, `MovieDetail`) through a pure mapper function (e.g. `mapOmdbToMovie`). Never let an external field name or shape leak past the API layer into components.
- Treat an API that returns HTTP 200 with a logical error (OMDb's `Response: "False"`) as an error, not a success — check for it with an explicit type guard (`isOmdbError`) before validating the success schema.
