import { useQuery } from '@tanstack/react-query'
import { getWatchlist } from '@/api/watchlist'

// Typed query keys: a single object as the source of truth for the key
// shared between useQuery and invalidateQueries, so a typo can't silently
// desync a query from the mutation that's supposed to refresh it.
// `as const` keeps the tuple literal (`readonly ['watchlist']`) instead of
// widening to `string[]`, which is what TanStack Query's types expect.
export const watchlistKeys = {
  all: ['watchlist'] as const,
}

export const useWatchlist = () => {
  return useQuery({
    queryKey: watchlistKeys.all,
    queryFn: getWatchlist,
  })
}
