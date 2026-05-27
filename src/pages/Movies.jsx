import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import { ApiError, discoverMovies } from '@/services/api';
import MovieCard from '@/components/movie/MovieCard';
import { SkeletonGrid } from '@/components/ui/SkeletonGrid';
import ErrorBanner from '@/components/ui/ErrorBanner';
import PageTransition from '@/components/layout/PageTransition';
import { DISCOVER_GENRES, SORT_OPTIONS, YEAR_OPTIONS } from '@/utils/discoverOptions';

export default function Movies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [genreId, setGenreId] = useState('');
  const [releaseYear, setReleaseYear] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);

  const fetchDiscover = useCallback(
    async (pageNum) => {
      const params = {
        sort_by: sortBy,
        page: pageNum,
      };
      if (genreId) params.with_genres = genreId;
      if (releaseYear) params.primary_release_year = releaseYear;
      if (sortBy === 'vote_average.desc') params.vote_count_gte = 200;
      return discoverMovies(params);
    },
    [sortBy, genreId, releaseYear],
  );

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLoadMoreError(null);
    setPage(1);
    try {
      const data = await fetchDiscover(1);
      setMovies(data.results || []);
      setTotalPages(data.total_pages || 1);
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not load movies.';
      setError(msg);
      setMovies([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [fetchDiscover]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  async function loadMore() {
    if (loading || page >= totalPages) return;
    setLoading(true);
    setLoadMoreError(null);
    try {
      const next = page + 1;
      const data = await fetchDiscover(next);
      setMovies((prev) => [...prev, ...(data.results || [])]);
      setPage(next);
      setTotalPages(data.total_pages || totalPages);
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not load more.';
      setLoadMoreError(msg);
    } finally {
      setLoading(false);
    }
  }

  const activeTags = [
    genreId && DISCOVER_GENRES.find((g) => String(g.id) === genreId)?.name,
    releaseYear,
  ].filter(Boolean);

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-5xl gradient-text">Movies</h1>
            <p className="mt-1 text-muted-foreground">Browse and filter the catalog (TMDB discover)</p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setFiltersOpen((o) => !o)}
            className={`flex items-center gap-2 rounded-xl glass px-4 py-2.5 text-sm font-medium transition-colors ${
              filtersOpen ? 'neon-border text-neon-cyan' : 'text-foreground hover:text-neon-cyan'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeTags.length > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neon-cyan text-xs font-bold text-background">
                {activeTags.length}
              </span>
            )}
          </motion.button>
        </div>

        {error && (
          <div className="mb-8">
            <ErrorBanner message={error} onRetry={loadInitial} />
          </div>
        )}

        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-4 rounded-2xl glass-strong p-6 sm:grid-cols-3">
                <FilterSelect
                  label="Sort by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  options={SORT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                />
                <FilterSelect
                  label="Genre"
                  value={genreId}
                  onChange={(e) => setGenreId(e.target.value)}
                  options={[
                    { value: '', label: 'All genres' },
                    ...DISCOVER_GENRES.map((g) => ({ value: String(g.id), label: g.name })),
                  ]}
                />
                <FilterSelect
                  label="Year"
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(e.target.value)}
                  options={[
                    { value: '', label: 'All years' },
                    ...YEAR_OPTIONS.map((y) => ({ value: String(y), label: String(y) })),
                  ]}
                />
              </div>
              {(genreId || releaseYear) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {genreId && (
                    <Tag onRemove={() => setGenreId('')}>
                      {DISCOVER_GENRES.find((g) => String(g.id) === genreId)?.name}
                    </Tag>
                  )}
                  {releaseYear && <Tag onRemove={() => setReleaseYear('')}>{releaseYear}</Tag>}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {loading && movies.length === 0 && !error ? (
          <SkeletonGrid count={20} />
        ) : !error ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {movies.map((movie, i) => (
                <MovieCard key={`${movie.id}-${i}`} movie={movie} animationIndex={i % 20} />
              ))}
            </div>
            {movies.length === 0 && !loading && (
              <p className="py-12 text-center text-muted-foreground">No movies match these filters.</p>
            )}
            {loadMoreError && (
              <div className="mt-6">
                <ErrorBanner message={loadMoreError} onRetry={loadMore} />
              </div>
            )}
            {page < totalPages && movies.length > 0 && (
              <div className="mt-10 flex justify-center">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={loadMore}
                  disabled={loading}
                  className="rounded-full glass neon-border px-8 py-3 font-semibold text-neon-cyan transition-all hover:neon-glow disabled:opacity-50"
                >
                  {loading ? 'Loading…' : 'Load more'}
                </motion.button>
              </div>
            )}
          </>
        ) : null}
      </div>
    </PageTransition>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className="w-full appearance-none rounded-xl glass px-3 py-2.5 pr-8 text-sm text-foreground focus:outline-none focus:neon-border"
        >
          {options.map((o) => (
            <option key={o.value || 'all'} value={o.value} className="bg-card">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </div>
  );
}

function Tag({ children, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full glass px-3 py-1 text-sm text-neon-cyan">
      {children}
      <button type="button" onClick={onRemove} className="ml-1 rounded p-0.5 hover:bg-white/10" aria-label="Remove filter">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
