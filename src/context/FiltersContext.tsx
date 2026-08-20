import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { WatchStatus } from '@/types/movie'

export type SortBy = 'title' | 'year' | 'rating'

interface FiltersState {
  statusFilter: WatchStatus | 'all'
  sortBy: SortBy
}

// Discriminated union: each action has a `type` tag plus only the payload
// that action needs. The reducer switches on `type`, and TS narrows
// `action.payload` to the right shape in each branch automatically.
type FiltersAction =
  | { type: 'SET_STATUS_FILTER'; payload: WatchStatus | 'all' }
  | { type: 'SET_SORT'; payload: SortBy }

const initialState: FiltersState = {
  statusFilter: 'all',
  sortBy: 'title',
}

const filtersReducer = (state: FiltersState, action: FiltersAction): FiltersState => {
  switch (action.type) {
    case 'SET_STATUS_FILTER':
      return { ...state, statusFilter: action.payload }
    case 'SET_SORT':
      return { ...state, sortBy: action.payload }
    default: {
      // Exhaustiveness check: if a new FiltersAction variant is ever added
      // without a matching `case`, `action` here won't be assignable to
      // `never` and TypeScript flags it at compile time — a runtime bug
      // caught before it ships.
      const exhaustiveCheck: never = action
      return exhaustiveCheck
    }
  }
}

interface FiltersContextValue {
  state: FiltersState
  dispatch: React.Dispatch<FiltersAction>
}

const FiltersContext = createContext<FiltersContextValue | undefined>(undefined)

export const FiltersProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(filtersReducer, initialState)
  return (
    <FiltersContext.Provider value={{ state, dispatch }}>
      {children}
    </FiltersContext.Provider>
  )
}

// Guarded consumer hook: throws instead of silently returning `undefined`
// if a component tries to read filters outside a <FiltersProvider>, so the
// mistake surfaces immediately instead of as a confusing runtime crash later.
// (react-refresh flags this file for exporting a hook alongside a
// component — standard, harmless for a context module, safe to disable.)
// eslint-disable-next-line react-refresh/only-export-components
export const useFilters = (): FiltersContextValue => {
  const ctx = useContext(FiltersContext)
  if (!ctx) {
    throw new Error('useFilters must be used within a FiltersProvider')
  }
  return ctx
}
