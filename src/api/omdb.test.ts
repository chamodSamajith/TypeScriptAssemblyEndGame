import { describe, it, expect } from 'vitest'
import { mapOmdbToMovie } from './omdb'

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
