import { useEffect, useState } from 'react'

// Generic hook: `T` lets this debounce a string, a number, an object —
// whatever the caller passes — and the return type matches the input type
// automatically instead of being hard-coded to `string`.
export const useDebounce = <T,>(value: T, delayMs: number): T => {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
