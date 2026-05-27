import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, X } from 'lucide-react';
import { ApiError, searchMovies } from '@/services/api';
import MovieCard from '@/components/movie/MovieCard';
import { SkeletonGrid } from '@/components/ui/SkeletonGrid';
import ErrorBanner from '@/components/ui/ErrorBanner';
import PageTransition from '@/components/layout/PageTransition';
import { useDebounce } from '@/hooks/useDebounce';

export default function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const params = new URLSearchParams(location.search);
  const initialQuery = params.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);

  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : '';
    navigate(`/search${qs}`, { replace: true });
  }, [debouncedQuery, navigate]);

  const runSearch = useCallback(async () => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setTotalPages(0);
      setTotalResults(0);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    setLoadMoreError(null);
    setPage(1);
    try {
      const data = await searchMovies(debouncedQuery, 1);
      setResults(data.results || []);
      setTotalPages(data.total_pages || 0);
      setTotalResults(data.total_results || 0);
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Search failed.';
      setError(msg);
      setResults([]);
      setTotalPages(0);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  async function loadMore() {
    if (!debouncedQuery.trim() || loading || page >= totalPages) return;
    setLoading(true);
    setLoadMoreError(null);
    try {
      const nextPage = page + 1;
      const data = await searchMovies(debouncedQuery, nextPage);
      setResults((prev) => [...prev, ...(data.results || [])]);
      setPage(nextPage);
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not load more results.';
      setLoadMoreError(msg);
    } finally {
      setLoading(false);
    }
  }

  function clearSearch() {
    setQuery('');
    setResults([]);
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display mb-2 text-5xl gradient-text"
          >
            Search
          </motion.h1>
          <p className="text-muted-foreground">Find movies by title (TMDB)</p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="relative mx-auto mb-10 max-w-2xl"
        >
          <SearchIcon className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-neon-cyan" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a movie title…"
            className="w-full rounded-2xl glass-strong py-4 pl-14 pr-12 text-lg text-foreground placeholder:text-muted-foreground neon-border focus:outline-none focus:shadow-[0_0_24px_rgba(0,229,255,0.12)]"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </motion.div>

        {error && debouncedQuery.trim() && (
          <div className="mb-8">
            <ErrorBanner message={error} onRetry={runSearch} />
          </div>
        )}

        {totalResults > 0 && !error && (
          <p className="mb-8 text-center text-sm text-muted-foreground">
            Found <span className="font-semibold text-neon-cyan">{totalResults.toLocaleString()}</span> results for
            &ldquo;{debouncedQuery}&rdquo;
          </p>
        )}

        {!query && (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full glass">
              <SearchIcon className="h-8 w-8 text-neon-cyan" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">Start typing</h3>
            <p className="text-muted-foreground">Results appear as you search</p>
          </div>
        )}

        {debouncedQuery && !loading && !error && results.length === 0 && (
          <div className="py-20 text-center">
            <p className="mb-2 text-xl font-semibold text-foreground">No results</p>
            <p className="text-muted-foreground">Try a different title.</p>
          </div>
        )}

        {loading && results.length === 0 && debouncedQuery.trim() && !error ? (
          <SkeletonGrid count={12} />
        ) : (
          <AnimatePresence>
            {results.length > 0 && !error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {results.map((movie, i) => (
                    <MovieCard key={`${movie.id}-${i}`} movie={movie} animationIndex={i % 12} />
                  ))}
                </div>
                {loadMoreError && (
                  <ErrorBanner message={loadMoreError} onRetry={loadMore} />
                )}
                {page < totalPages && (
                  <div className="flex justify-center">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={loadMore}
                      disabled={loading}
                      className="rounded-full glass neon-border px-8 py-3 font-semibold text-neon-cyan disabled:opacity-50"
                    >
                      {loading ? 'Loading…' : 'Load more'}
                    </motion.button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </PageTransition>
  );
}
