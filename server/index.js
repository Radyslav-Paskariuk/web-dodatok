/**
 * Small Express API for Movie Catalog Pro.
 * Forwards selected requests to TMDB; the API key stays on the server only.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const PORT = Number(process.env.PORT) || 5000;
const apiKey = process.env.TMDB_API_KEY?.trim();

const app = express();
app.use(cors());
app.use(express.json());

/** Build TMDB URL with api_key. */
function tmdbUrl(path, query = {}) {
  const params = new URLSearchParams();
  params.set('api_key', apiKey || '');
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  return `${TMDB_BASE}${path}?${params}`;
}

async function fetchTmdb(path, query = {}) {
  if (!apiKey) {
    const err = new Error('Server misconfiguration: TMDB_API_KEY is not set');
    err.statusCode = 503;
    throw err;
  }

  const url = tmdbUrl(path, query);
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.status_message || res.statusText || 'TMDB request failed');
    err.statusCode = res.status;
    throw err;
  }

  return data;
}

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

// --- Routes (static paths before /:id) ---

app.get(
  '/api/movies/popular',
  asyncRoute(async (req, res) => {
    const page = req.query.page ? String(req.query.page) : '1';
    const data = await fetchTmdb('/movie/popular', { page });
    res.json(data);
  }),
);

app.get(
  '/api/movies/search',
  asyncRoute(async (req, res) => {
    const q = (req.query.q || '').trim();
    if (!q) {
      return res.json({ page: 1, results: [], total_pages: 0, total_results: 0 });
    }
    const page = req.query.page ? String(req.query.page) : '1';
    const data = await fetchTmdb('/search/movie', {
      query: q,
      page,
      include_adult: 'false',
    });
    res.json(data);
  }),
);

/** Discover (filters / genres browse) — query string passed through to TMDB. */
app.get(
  '/api/discover/movie',
  asyncRoute(async (req, res) => {
    const allowed = [
      'page',
      'sort_by',
      'with_genres',
      'primary_release_year',
      'vote_count_gte',
    ];
    const query = {};
    for (const key of allowed) {
      if (req.query[key] !== undefined && req.query[key] !== '') {
        query[key] = String(req.query[key]);
      }
    }
    if (!query.sort_by) query.sort_by = 'popularity.desc';
    if (!query.page) query.page = '1';

    const data = await fetchTmdb('/discover/movie', query);
    res.json(data);
  }),
);

app.get(
  '/api/movies/:id',
  asyncRoute(async (req, res) => {
    const { id } = req.params;
    const append = req.query.append_to_response || 'credits,videos,similar';
    const data = await fetchTmdb(`/movie/${id}`, { append_to_response: append });
    res.json(data);
  }),
);

app.get(
  '/api/genres',
  asyncRoute(async (_req, res) => {
    const data = await fetchTmdb('/genre/movie/list');
    res.json(data);
  }),
);

// Health check (optional, useful for coursework demos)
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, tmdbConfigured: Boolean(apiKey) });
});

// Error handler
app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`API server http://localhost:${PORT}`);
  if (!apiKey) console.warn('Warning: TMDB_API_KEY missing — set server/.env');
});
