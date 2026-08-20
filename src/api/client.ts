import axios, { AxiosError, type AxiosRequestConfig } from 'axios'

// A custom error class so callers can `catch` one specific error type
// instead of guessing at whatever shape axios/fetch/JSON.parse throws.
// `extends Error` gives us the standard `message`/`stack`; the extra fields
// are `readonly` because nothing downstream should mutate an error after
// it's thrown, and `status`/`info` are private-ish detail, exposed for
// callers that want to branch on HTTP status.
export class ApiError extends Error {
  readonly status?: number
  readonly info?: unknown

  constructor(message: string, status?: number, info?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.info = info
  }
}

const http = axios.create()

// Generic function: `T` is supplied by the caller (`request<Movie[]>(...)`)
// so the return type is whatever shape the caller expects, instead of every
// call site having to cast the response by hand. The response body is typed
// as `unknown` inside axios by default until we assert `T` here — callers
// that need real runtime safety (like OMDb responses) should still run the
// result through a Zod schema rather than trusting this assertion alone.
export const request = async <T,>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> => {
  try {
    const response = await http.request<T>({ url, ...config })
    return response.data
  } catch (err) {
    if (err instanceof AxiosError) {
      throw new ApiError(
        err.message,
        err.response?.status,
        err.response?.data,
      )
    }
    // Not an axios error (e.g. a bug in our own code) — rethrow as-is
    // rather than masking it as an ApiError.
    throw err
  }
}
