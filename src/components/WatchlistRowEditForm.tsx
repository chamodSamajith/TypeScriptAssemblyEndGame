import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { WatchlistItem, WatchlistItemUpdate, WatchStatus } from '@/types/movie'
import { WATCH_STATUSES } from '@/types/movie'

interface EditDraft {
  status: WatchStatus
  rating: string
  notes: string
}

// Hand-rolled validation (no form library) — returns a list of error
// messages instead of throwing, so the form can show them all at once.
const validateEdit = (draft: EditDraft): string[] => {
  const errors: string[] = []

  if (draft.rating !== '') {
    const ratingNum = Number(draft.rating)
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 10) {
      errors.push('Rating must be a whole number from 1 to 10.')
    }
  }

  if (draft.notes.length > 280) {
    errors.push('Notes must be 280 characters or fewer.')
  }

  return errors
}

interface WatchlistRowEditFormProps {
  item: WatchlistItem
  onSave: (patch: WatchlistItemUpdate) => void
  onCancel: () => void
}

export const WatchlistRowEditForm = ({ item, onSave, onCancel }: WatchlistRowEditFormProps) => {
  const [draft, setDraft] = useState<EditDraft>({
    status: item.status,
    rating: item.rating?.toString() ?? '',
    notes: item.notes ?? '',
  })
  const [errors, setErrors] = useState<string[]>([])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const validationErrors = validateEdit(draft)
    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave({
      status: draft.status,
      rating: draft.rating === '' ? undefined : Number(draft.rating),
      notes: draft.notes,
    })
  }

  const handleStatusChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setDraft((d) => ({ ...d, status: e.target.value as WatchStatus }))
  }

  return (
    // noValidate: we hand-roll validation below, so the browser's built-in
    // constraint validation (e.g. the rating input's max="10") shouldn't
    // silently block submission before our own checks run.
    <form onSubmit={handleSubmit} noValidate className="list-group-item">
      <div className="row g-2 align-items-start">
        <div className="col-12 col-md-3">
          <strong>{item.title}</strong>
        </div>
        <div className="col-6 col-md-3">
          <label className="visually-hidden" htmlFor={`status-${item.id}`}>
            Status
          </label>
          <select
            id={`status-${item.id}`}
            className="form-select"
            value={draft.status}
            onChange={handleStatusChange}
          >
            {WATCH_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label className="visually-hidden" htmlFor={`rating-${item.id}`}>
            Rating
          </label>
          <input
            id={`rating-${item.id}`}
            type="number"
            min={1}
            max={10}
            className="form-control"
            value={draft.rating}
            onChange={(e) => setDraft((d) => ({ ...d, rating: e.target.value }))}
            placeholder="1-10"
          />
        </div>
        <div className="col-12 col-md-4">
          <label className="visually-hidden" htmlFor={`notes-${item.id}`}>
            Notes
          </label>
          <textarea
            id={`notes-${item.id}`}
            className="form-control"
            value={draft.notes}
            onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            maxLength={280}
            rows={1}
          />
        </div>
      </div>

      {errors.length > 0 && (
        <div className="alert alert-danger mt-2 mb-0 py-2">
          <ul className="mb-0">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-2 d-flex gap-2">
        <button type="submit" className="btn btn-primary btn-sm">
          Save
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
