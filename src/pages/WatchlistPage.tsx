import { useMemo } from 'react'
import type { WatchlistItem, WatchStatus } from '@/types/movie'
import { WATCH_STATUSES } from '@/types/movie'
import { useWatchlist } from '@/hooks/useWatchlist'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { List } from '@/components/ui/List'
import { WatchlistRow } from '@/components/WatchlistRow'
import { Select } from '@/components/ui/Select'
import { FiltersProvider, useFilters, type SortBy } from '@/context/FiltersContext'

const applyFiltersAndSort = (items: WatchlistItem[], statusFilter: string, sortBy: string) => {
  const filtered =
    statusFilter === 'all' ? items : items.filter((item) => item.status === statusFilter)

  return [...filtered].sort((a, b) => {
    if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0)
    if (sortBy === 'title') return a.title.localeCompare(b.title)
    return 0 // 'year' has no field on WatchlistItem to sort by here
  })
}

const WatchlistContent = () => {
  const { data: items, isLoading, isError } = useWatchlist()
  const { state, dispatch } = useFilters()

  // useMemo instead of useEffect + extra state: filtering/sorting is pure
  // derived data from `items` + `state`, with no side effect involved, so
  // recomputing it on render (memoized) avoids the extra render pass and
  // stale-state risk that an effect-plus-setState version would introduce.
  const visibleItems = useMemo(
    () => applyFiltersAndSort(items ?? [], state.statusFilter, state.sortBy),
    [items, state.statusFilter, state.sortBy],
  )

  if (isLoading) return <Spinner label="Loading watchlist…" />
  if (isError) return <EmptyState message="Couldn't load your watchlist." />

  return (
    <div>
      <div className="row g-3 mb-2">
        <div className="col-6 col-md-3">
          <Select
            id="status-filter"
            label="Filter by status"
            value={state.statusFilter}
            onValueChange={(value) =>
              // Cast is safe: the <option> values below are hard-coded to
              // exactly this union, so the raw string from the native
              // <select> can only ever be one of these values.
              dispatch({
                type: 'SET_STATUS_FILTER',
                payload: value as WatchStatus | 'all',
              })
            }
          >
            <option value="all">All</option>
            {WATCH_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </div>
        <div className="col-6 col-md-3">
          <Select
            id="sort-by"
            label="Sort by"
            value={state.sortBy}
            onValueChange={(value) =>
              // Same as above — the <option> values are hard-coded to SortBy.
              dispatch({ type: 'SET_SORT', payload: value as SortBy })
            }
          >
            <option value="title">Title</option>
            <option value="rating">Rating</option>
          </Select>
        </div>
      </div>

      <List
        items={visibleItems}
        keyExtractor={(item) => item.id}
        emptyMessage="Nothing matches this filter."
        className="list-group"
        renderItem={(item) => <WatchlistRow item={item} />}
      />
    </div>
  )
}

export const WatchlistPage = () => {
  return (
    <FiltersProvider>
      <WatchlistContent />
    </FiltersProvider>
  )
}
