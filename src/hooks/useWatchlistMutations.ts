import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  addToWatchlist,
  updateWatchlistItem,
  removeFromWatchlist,
} from '@/api/watchlist'
import { watchlistKeys } from './useWatchlist'
import type { WatchlistItemUpdate } from '@/types/movie'

export const useAddToWatchlist = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addToWatchlist,
    // Invalidate the watchlist query after a successful write so the list/
    // badge refetch instead of going stale — this is the replacement for
    // manually dispatching a Redux action to update the cached list by hand.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: watchlistKeys.all })
    },
  })
}

interface UpdateVariables {
  id: string
  patch: WatchlistItemUpdate
}

export const useUpdateWatchlistItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: UpdateVariables) => updateWatchlistItem(id, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: watchlistKeys.all })
    },
  })
}

export const useRemoveFromWatchlist = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: removeFromWatchlist,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: watchlistKeys.all })
    },
  })
}
