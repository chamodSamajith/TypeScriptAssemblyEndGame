import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WatchlistRowEditForm } from './WatchlistRowEditForm'
import type { WatchlistItem } from '@/types/movie'

const item: WatchlistItem = {
  id: '1',
  imdbID: 'tt1375666',
  title: 'Inception',
  poster: 'N/A',
  status: 'planned',
}

describe('WatchlistRowEditForm', () => {
  it('shows a validation error and does not save when rating is out of range', async () => {
    const onSave = vi.fn()
    render(<WatchlistRowEditForm item={item} onSave={onSave} onCancel={vi.fn()} />)

    await userEvent.type(screen.getByLabelText(/rating/i), '99')
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(await screen.findByText(/rating must be a whole number/i)).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves the draft when valid', async () => {
    const onSave = vi.fn()
    render(<WatchlistRowEditForm item={item} onSave={onSave} onCancel={vi.fn()} />)

    await userEvent.type(screen.getByLabelText(/rating/i), '8')
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'planned', rating: 8 }),
    )
  })
})
