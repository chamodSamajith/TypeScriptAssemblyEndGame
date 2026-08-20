import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchMovies } from '@/api/omdb'
import { useWatchlist } from '@/hooks/useWatchlist'
import { useAddToWatchlist } from '@/hooks/useWatchlistMutations'
import { Input } from '@/components/ui/Input'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { List } from '@/components/ui/List'
import { MovieCard } from '@/components/MovieCard'
import { useDebounce } from '@/hooks/useDebounce'

export const SearchPage = () => {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)

  const { data: movies, isLoading, isError, error } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchMovies(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
  })

  const { data: watchlist } = useWatchlist()
  const addMutation = useAddToWatchlist()

  const watchlistImdbIDs = new Set((watchlist ?? []).map((item) => item.imdbID))

  const handleAdd = (movie: { imdbID: string; title: string; poster: string }) => {
    addMutation.mutate({
      imdbID: movie.imdbID,
      title: movie.title,
      poster: movie.poster,
      status: 'planned',
    })
  }

  return (
    <div>
      <Input
        id="search"
        label="Search movies"
        placeholder="e.g. Inception"
        value={query}
        onValueChange={setQuery}
      />

      {debouncedQuery.trim().length === 0 && (
        <EmptyState message="Start typing to search OMDb for a movie." />
      )}

      {isLoading && debouncedQuery.trim().length > 0 && <Spinner label="Searching…" />}

      {isError && (
        <EmptyState message={error instanceof Error ? error.message : 'Something went wrong.'} />
      )}

      {movies && movies.length === 0 && (
        <EmptyState message={`No results for "${debouncedQuery}".`} />
      )}

      {movies && movies.length > 0 && (
        <List
          items={movies}
          keyExtractor={(movie) => movie.imdbID}
          emptyMessage="No results."
          itemWrapperClassName="col"
          renderItem={(movie) => (
            <MovieCard
              movie={movie}
              isInWatchlist={watchlistImdbIDs.has(movie.imdbID)}
              onAdd={() => handleAdd(movie)}
            />
          )}
        />
      )}
    </div>
  )
}
