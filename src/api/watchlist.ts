import { request } from './client'
import type {
  WatchlistItem,
  NewWatchlistItem,
  WatchlistItemUpdate,
} from '@/types/movie'

const BASE_URL = import.meta.env.VITE_API_URL
if (!BASE_URL) {
  // Fail loudly at startup rather than letting every call quietly hit a
  // malformed URL — without this, a missing .env produces a confusing
  // "X.map is not a function" deep inside a component instead of a clear
  // "you forgot to set VITE_API_URL" message.
  throw new Error(
    'VITE_API_URL is not set. Copy .env.example to .env and set VITE_API_URL (and run `npm run api`).',
  )
}

export const getWatchlist = (): Promise<WatchlistItem[]> => {
  return request<WatchlistItem[]>(`${BASE_URL}/watchlist`)
}

export const addToWatchlist = (
  item: NewWatchlistItem,
): Promise<WatchlistItem> => {
  return request<WatchlistItem>(`${BASE_URL}/watchlist`, {
    method: 'POST',
    data: item,
  })
}

export const updateWatchlistItem = (
  id: string,
  patch: WatchlistItemUpdate,
): Promise<WatchlistItem> => {
  return request<WatchlistItem>(`${BASE_URL}/watchlist/${id}`, {
    method: 'PATCH',
    data: patch,
  })
}

export const removeFromWatchlist = (id: string): Promise<void> => {
  return request<void>(`${BASE_URL}/watchlist/${id}`, {
    method: 'DELETE',
  })
}
