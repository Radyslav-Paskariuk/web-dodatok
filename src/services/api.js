/**
 * Talks to our Express backend only (`/api/...`). The TMDB API key lives on the server.
 *
 * Dev: run the server (`npm run dev` in /server) and Vite proxies `/api` → http://localhost:5000.
 * Production: set `VITE_API_URL` to your deployed API origin (no trailing slash).
 */

const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  /** @param {number} status */
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * @param {string} path - starts with /api/...
 * @param {Record<string, string | number | boolean | undefined>} [query]
 */
async function apiGet(path, query = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  const url = `${API_ORIGIN}${path}${qs ? `?${qs}` : ''}`;

  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (e) {
    throw new ApiError(e instanceof Error ? e.message : 'Network error', 0);
  }

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const errBody = await response.json();
      if (errBody?.error) detail = errBody.error;
      else if (errBody?.status_message) detail = errBody.status_message;
    } catch {
      /* ignore */
    }
    throw new ApiError(detail || `Request failed (${response.status})`, response.status);
  }

  return response.json();
}

/** @param {number} [page] */
export async function getPopularMovies(page = 1) {
  return apiGet('/api/movies/popular', { page });
}

/**
 * @param {string} query
 * @param {number} [page]
 */
export async function searchMovies(query, page = 1) {
  const q = query?.trim();
  if (!q) {
    return { page: 1, results: [], total_pages: 0, total_results: 0 };
  }
  return apiGet('/api/movies/search', { q, page, include_adult: false });
}

/**
 * Full detail + credits, videos, similar.
 * @param {string|number} id
 */
export async function getMovieDetails(id) {
  return apiGet(`/api/movies/${id}`, {
    append_to_response: 'credits,videos,similar',
  });
}

/** Movie genre list. */
export async function getGenres() {
  return apiGet('/api/genres');
}

/** Discover with sort / genre / year filters (Movies browse page). */
export async function discoverMovies(params = {}) {
  const merged = { sort_by: 'popularity.desc', page: 1, ...params };
  const query = Object.fromEntries(
    Object.entries(merged)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => [k, String(v)]),
  );
  return apiGet('/api/discover/movie', query);
}

/**
 * @param {string|number} genreId
 * @param {number} [page]
 */
export async function getMoviesByGenre(genreId, page = 1) {
  return apiGet('/api/discover/movie', {
    with_genres: String(genreId),
    page,
    sort_by: 'popularity.desc',
  });
}
