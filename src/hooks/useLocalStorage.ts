import { useState, type Dispatch, type SetStateAction } from 'react'

// Generic hook: `T` is whatever value the caller stores (a string, a
// boolean, an object — JSON.stringify/parse handle the rest), so this one
// hook works for the dark-mode setting here and anything else later without
// being rewritten per value type.
export const useLocalStorage = <T,>(
  key: string,
  initialValue: T,
): [T, Dispatch<SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? (JSON.parse(stored) as T) : initialValue
    } catch {
      // Corrupt/inaccessible storage — fall back to the initial value
      // rather than crashing the app.
      return initialValue
    }
  })

  const setAndPersist = (next: SetStateAction<T>) => {
    setValue((prev) => {
      const resolved = next instanceof Function ? next(prev) : next
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved))
      } catch {
        // Storage full/unavailable — keep the in-memory value updated even
        // if persisting it fails.
      }
      return resolved
    })
  }

  return [value, setAndPersist]
}
