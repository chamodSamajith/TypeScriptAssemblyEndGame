import { useState } from 'react'
import type { WatchlistItem } from '@/types/movie'
import { useUpdateWatchlistItem, useRemoveFromWatchlist } from '@/hooks/useWatchlistMutations'
import { ConfirmModal } from './ui/ConfirmModal'
import { WatchlistRowEditForm } from './WatchlistRowEditForm'

interface WatchlistRowProps {
  item: WatchlistItem
}

export const WatchlistRow = ({ item }: WatchlistRowProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const updateMutation = useUpdateWatchlistItem()
  const removeMutation = useRemoveFromWatchlist()

  if (isEditing) {
    return (
      <WatchlistRowEditForm
        item={item}
        onCancel={() => setIsEditing(false)}
        onSave={(patch) => {
          updateMutation.mutate(
            { id: item.id, patch },
            { onSuccess: () => setIsEditing(false) },
          )
        }}
      />
    )
  }

  return (
    <div className="list-group-item d-flex align-items-center gap-3">
      <div className="flex-grow-1">
        <strong>{item.title}</strong>{' '}
        <span className="badge text-bg-secondary">{item.status}</span>
        {item.rating !== undefined && (
          <span className="ms-2 text-secondary">★ {item.rating}/10</span>
        )}
        {item.notes && <p className="mb-0 text-secondary small">{item.notes}</p>}
      </div>
      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setIsEditing(true)}>
        Edit
      </button>
      <button
        type="button"
        className="btn btn-outline-danger btn-sm"
        onClick={() => setConfirmingDelete(true)}
      >
        Delete
      </button>

      <ConfirmModal
        open={confirmingDelete}
        title="Delete from watchlist"
        message={`Remove "${item.title}" from your watchlist?`}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          removeMutation.mutate(item.id, { onSuccess: () => setConfirmingDelete(false) })
        }}
      />
    </div>
  )
}
