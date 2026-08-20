import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mapOmdbToMovie, searchMovies } from './omdb'
import { request, ApiError } from './client'

// `request` is the network boundary (src/api/client.ts) — mocking it here
// keeps these tests off the real network while still exercising the Zod
// parsing/mapping logic in searchMovies.
vi.mock('./client', async () => {
  const actual = await vi.importActual<typeof import('./client')>('./client')
  return { ...actual, request: vi.fn() }
})

const mockedRequest = vi.mocked(request)

describe('mapOmdbToMovie', () => {
  it('maps OMDb search-item fields to the internal Movie shape', () => {
    const result = mapOmdbToMovie({
      Title: 'Inception',
      Year: '2010',
      imdbID: 'tt1375666',
      Poster: 'https://example.com/poster.jpg',
    })

    expect(result).toEqual({
      imdbID: 'tt1375666',
      title: 'Inception',
      year: 2010,
      poster: 'https://example.com/poster.jpg',
    })
  })

  it('takes only the first 4 digits of multi-year strings like TV series', () => {
    const result = mapOmdbToMovie({
      Title: 'Breaking Bad',
      Year: '2008–2013',
      imdbID: 'tt0903747',
      Poster: 'N/A',
    })

    expect(result.year).toBe(2008)
  })
})

describe('searchMovies', () => {
  beforeEach(() => {
    mockedRequest.mockReset()
  })

  it('maps a successful OMDb search response to internal Movie objects', async () => {
    mockedRequest.mockResolvedValueOnce({
      Search: [
        { Title: 'Inception', Year: '2010', imdbID: 'tt1375666', Poster: 'poster.jpg' },
      ],
      totalResults: '1',
      Response: 'True',
    })

    const result = await searchMovies('inception')

    expect(result).toEqual([
      { imdbID: 'tt1375666', title: 'Inception', year: 2010, poster: 'poster.jpg' },
    ])
  })

  it('passes the query, page, and api key as request params', async () => {
    mockedRequest.mockResolvedValueOnce({ Response: 'True', Search: [] })

    await searchMovies('batman', 2)

    expect(mockedRequest).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        // vitest's `expect.objectContaining` is untyped; assert `unknown` rather than letting `any` leak
        params: expect.objectContaining({ s: 'batman', page: 2 }) as unknown,
      }),
    )
  })

  it('defaults to page 1 when no page is given', async () => {
    mockedRequest.mockResolvedValueOnce({ Response: 'True', Search: [] })

    await searchMovies('matrix')

    expect(mockedRequest).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        // vitest's `expect.objectContaining` is untyped; assert `unknown` rather than letting `any` leak
        params: expect.objectContaining({ page: 1 }) as unknown,
      }),
    )
  })

  it('returns an empty array when OMDb reports no Search results', async () => {
    mockedRequest.mockResolvedValueOnce({ Response: 'True' })

    const result = await searchMovies('zzz-no-such-movie')

    expect(result).toEqual([])
  })

  it('throws an ApiError when OMDb responds with Response: "False"', async () => {
    mockedRequest.mockResolvedValue({
      Response: 'False',
      Error: 'Movie not found!',
    })

    await expect(searchMovies('nonexistent')).rejects.toThrow(ApiError)
    await expect(searchMovies('nonexistent')).rejects.toThrow('Movie not found!')
  })
})
