// interface vs type: we use `interface` for object shapes (things that
// describe "a thing with these fields") because they read naturally and can
// be `extends`-ed, and `type` for unions, aliases, and anything that isn't a
// plain object shape (like WatchStatus below). Either works for simple
// object shapes — this is a convention, not a hard TS rule.

/** A movie as returned by an OMDb search, mapped to our internal shape. */
export interface Movie {
  readonly imdbID: string
  title: string
  year: number
  poster: string
}

/** Full detail for a single movie (OMDb's "by id" lookup), mapped to ours. */
export interface MovieDetail extends Movie {
  plot: string
  genre: string
  director: string
  imdbRating: string
}

// String literal union — a fixed, known set of values. Prefer this over a
// TS `enum` for simple string sets: it's structurally just a string, so it
// serializes to JSON cleanly and needs no runtime import.
export type WatchStatus = 'planned' | 'watching' | 'watched'

// `as const` locks this down to a readonly tuple of the literal values
// (not a plain `string[]`), so it can double as the source of truth for
// <select> options and for the WatchStatus union type below.
export const WATCH_STATUSES = ['planned', 'watching', 'watched'] as const

export interface WatchlistItem {
  readonly id: string
  readonly imdbID: string
  title: string
  poster: string
  status: WatchStatus
  /** Optional — not every saved movie has been rated yet. */
  rating?: number
  /** Optional — user's free-text notes. */
  notes?: string
}

// Utility type: Omit — everything about a WatchlistItem except its id,
// because the id is assigned by json-server when the item is created.
export type NewWatchlistItem = Omit<WatchlistItem, 'id'>

// Utility types: Partial + Pick — only the fields the inline-edit form can
// change, and none of them are required (a PATCH may touch just one field).
export type WatchlistItemUpdate = Partial<
  Pick<WatchlistItem, 'status' | 'rating' | 'notes'>
>
