import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMovieDetail } from '@/api/omdb'
import { useWatchlist } from '@/hooks/useWatchlist'
import { useAddToWatchlist, useRemoveFromWatchlist } from '@/hooks/useWatchlistMutations'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'

export const MovieDetailPage = () => {
  // useParams is generic over the expected param names, so `imdbID` below
  // is typed as `string | undefined` instead of `any`.
  const { imdbID } = useParams<{ imdbID: string }>()

  const { data: movie, isLoading, isError } = useQuery({
    queryKey: ['movie', imdbID],
    queryFn: () => getMovieDetail(imdbID!),
    enabled: Boolean(imdbID),
  })

  const { data: watchlist } = useWatchlist()
  const addMutation = useAddToWatchlist()
  const removeMutation = useRemoveFromWatchlist()

  const watchlistEntry = watchlist?.find((item) => item.imdbID === imdbID)

  return (
    <div>
      <Link to="/" className="d-inline-block mb-3">
        &larr; Back to search
      </Link>

      {isLoading && <Spinner label="Loading movie…" />}
      {isError && <EmptyState message="Couldn't load this movie." />}

      {movie && (
        <div className="row g-4">
          <div className="col-12 col-md-4">
            {movie.poster === 'N/A' ? (
              <div className="poster-placeholder" />
            ) : (
              <img src={movie.poster} alt={`${movie.title} poster`} className="img-fluid rounded" />
            )}
          </div>
          <div className="col-12 col-md-8">
            <h2>
              {movie.title} <small className="text-secondary">({movie.year})</small>
            </h2>
            <p className="text-secondary">
              {movie.genre} &middot; Directed by {movie.director} &middot; IMDb {movie.imdbRating}
            </p>
            <p>{movie.plot}</p>

            {watchlistEntry ? (
              <Button variant="danger" onClick={() => removeMutation.mutate(watchlistEntry.id)}>
                Remove from watchlist
              </Button>
            ) : (
              <Button
                onClick={() =>
                  addMutation.mutate({
                    imdbID: movie.imdbID,
                    title: movie.title,
                    poster: movie.poster,
                    status: 'planned',
                  })
                }
              >
                Add to watchlist
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
