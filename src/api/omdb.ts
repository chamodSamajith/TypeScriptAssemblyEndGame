import { z } from 'zod'
import { request, ApiError } from './client'
import type { Movie, MovieDetail } from '@/types/movie'

const BASE_URL = 'https://www.omdbapi.com/'
const API_KEY = import.meta.env.VITE_OMDB_API_KEY

// Zod schema: describes the *external* OMDb shape and validates it at
// runtime. Network responses are `unknown` as far as TypeScript is
// concerned — a Zod `.parse()` is what actually proves the data matches
// this shape before we let it into the rest of the app.
const omdbSearchItemSchema = z.object({
  Title: z.string(),
  Year: z.string(),
  imdbID: z.string(),
  Poster: z.string(),
})

const omdbSearchResponseSchema = z.object({
  Search: z.array(omdbSearchItemSchema).optional(),
  totalResults: z.string().optional(),
  Response: z.string(),
  Error: z.string().optional(),
})

const omdbDetailSchema = z.object({
  Title: z.string(),
  Year: z.string(),
  imdbID: z.string(),
  Poster: z.string(),
  Plot: z.string(),
  Genre: z.string(),
  Director: z.string(),
  imdbRating: z.string(),
  Response: z.string(),
  Error: z.string().optional(),
})

// `z.infer` derives a TS type straight from the schema, so the schema is
// the single source of truth — no hand-written type that can drift out of
// sync with the validation.
type OmdbSearchItem = z.infer<typeof omdbSearchItemSchema>
type OmdbDetail = z.infer<typeof omdbDetailSchema>

// OMDb's quirk: a failed lookup still comes back as HTTP 200, with
// `Response: "False"` and an `Error` message in the body instead of a
// non-2xx status. A custom type guard (`x is Y`) narrows the union down to
// that error shape so callers get real type safety instead of an `any`.
const isOmdbError = (
  data: { Response: string; Error?: string },
): data is { Response: 'False'; Error: string } => {
  return data.Response === 'False'
}

const mapSearchItemToMovie = (item: OmdbSearchItem): Movie => {
  return {
    imdbID: item.imdbID,
    title: item.Title,
    year: Number(item.Year.slice(0, 4)), // "2010–2014" style years -> take the first 4 digits
    poster: item.Poster,
  }
}

export const mapOmdbToMovie = (item: OmdbSearchItem): Movie => {
  return mapSearchItemToMovie(item)
}

const mapDetailToMovieDetail = (detail: OmdbDetail): MovieDetail => {
  return {
    ...mapSearchItemToMovie(detail),
    plot: detail.Plot,
    genre: detail.Genre,
    director: detail.Director,
    imdbRating: detail.imdbRating,
  }
}

export const searchMovies = async (
  query: string,
  page = 1,
): Promise<Movie[]> => {
  const raw = await request<unknown>(BASE_URL, {
    params: { apikey: API_KEY, s: query, page },
  })
  const data = omdbSearchResponseSchema.parse(raw)

  if (isOmdbError(data)) {
    throw new ApiError(data.Error)
  }

  return (data.Search ?? []).map(mapSearchItemToMovie)
}

export const getMovieDetail = async (imdbID: string): Promise<MovieDetail> => {
  const raw = await request<unknown>(BASE_URL, {
    params: { apikey: API_KEY, i: imdbID },
  })
  const data = omdbDetailSchema.parse(raw)

  if (isOmdbError(data)) {
    throw new ApiError(data.Error)
  }

  return mapDetailToMovieDetail(data)
}
