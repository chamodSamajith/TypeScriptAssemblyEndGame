import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { MovieCard } from './MovieCard'
import type { Movie } from '@/types/movie'

const movie: Movie = {
  imdbID: 'tt1375666',
  title: 'Inception',
  year: 2010,
  poster: 'N/A',
}

const renderCard = (isInWatchlist: boolean, onAdd = vi.fn()) => {
  render(
    <MemoryRouter>
      <MovieCard movie={movie} isInWatchlist={isInWatchlist} onAdd={onAdd} />
    </MemoryRouter>,
  )
  return onAdd
}

describe('MovieCard', () => {
  it('renders the title and year', () => {
    renderCard(false)
    expect(screen.getByText('Inception')).toBeInTheDocument()
    expect(screen.getByText('2010')).toBeInTheDocument()
  })

  it('disables the add button when already in the watchlist', () => {
    renderCard(true)
    expect(screen.getByRole('button', { name: /in watchlist/i })).toBeDisabled()
  })

  it('calls onAdd when the add button is clicked', async () => {
    const onAdd = renderCard(false)
    await userEvent.click(screen.getByRole('button', { name: /add to watchlist/i }))
    expect(onAdd).toHaveBeenCalledOnce()
  })
})
