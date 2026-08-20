import { Link } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { Button } from './ui/Button'

interface MovieCardProps {
  movie: Movie
  isInWatchlist: boolean
  onAdd: () => void
}

export const MovieCard = ({ movie, isInWatchlist, onAdd }: MovieCardProps) => {
  return (
    <div className="card h-100">
      <Link to={`/movie/${movie.imdbID}`}>
        {movie.poster === 'N/A' ? (
          <div className="poster-placeholder" />
        ) : (
          <img src={movie.poster} alt={`${movie.title} poster`} className="card-img-top" />
        )}
      </Link>
      <div className="card-body d-flex flex-column">
        <h6 className="card-title">{movie.title}</h6>
        <p className="card-text text-secondary small">{movie.year}</p>
        <Button
          variant="outline-secondary"
          className="mt-auto"
          onClick={onAdd}
          disabled={isInWatchlist}
        >
          {isInWatchlist ? 'In watchlist' : 'Add to watchlist'}
        </Button>
      </div>
    </div>
  )
}
