import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { ApiError, getGenres, getMoviesByGenre } from '@/services/api';
import MovieCard from '@/components/movie/MovieCard';
import { SkeletonGrid } from '@/components/ui/SkeletonGrid';
import ErrorBanner from '@/components/ui/ErrorBanner';
import PageTransition from '@/components/layout/PageTransition';

const GENRE_ICONS = {
  28: '💥',
  12: '🗺️',
  16: '🎨',
  35: '😂',
  80: '🔫',
  18: '🎭',
  14: '🧙',
  27: '👻',
  9648: '🔍',
  10749: '💕',
  878: '🚀',
  53: '😱',
};

const CARD_THEMES = [
  'from-red-500/20 to-orange-500/20 border-red-500/30 hover:border-red-400/50',
  'from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:border-cyan-400/50',
  'from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:border-pink-400/50',
  'from-green-500/20 to-emerald-500/20 border-green-500/30 hover:border-emerald-400/50',
  'from-amber-500/20 to-yellow-500/20 border-amber-500/30 hover:border-yellow-400/50',
  'from-indigo-500/20 to-violet-500/20 border-indigo-500/30 hover:border-violet-400/50',
];

/**
 * Genres hub: grid at /genres, movie list at /genres/:genreId (same file, two views).
 */
export default function Genres() {
  const { genreId } = useParams();

  if (genreId) {
    return <GenreMovies genreId={genreId} />;
  }

  return <GenreGrid />;
}

function GenreGrid() {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getGenres();
      setGenres(data.genres || []);
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not load genres.';
      setError(msg);
      setGenres([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="font-display mb-2 text-5xl gradient-text">Genres</h1>
          <p className="text-muted-foreground">Pick a category to browse movies</p>
        </div>

        {error && (
          <div className="mb-8">
            <ErrorBanner message={error} onRetry={load} />
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-video animate-pulse rounded-2xl glass" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {genres.map((genre, i) => {
              const theme = CARD_THEMES[i % CARD_THEMES.length];
              const icon = GENRE_ICONS[genre.id] || '🎬';
              return (
                <motion.div
                  key={genre.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link to={`/genres/${genre.id}`}>
                    <div
                      className={`flex aspect-video cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border bg-gradient-to-br p-4 glass transition-colors ${theme}`}
                    >
                      <span className="text-4xl" aria-hidden>
                        {icon}
                      </span>
                      <span className="text-center text-sm font-semibold text-foreground">{genre.name}</span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

function GenreMovies({ genreId }) {
  const [movies, setMovies] = useState([]);
  const [genreName, setGenreName] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLoadMoreError(null);
    setMovies([]);
    setPage(1);
    try {
      const [moviesData, genresData] = await Promise.all([getMoviesByGenre(genreId, 1), getGenres()]);
      setMovies(moviesData.results || []);
      setTotalPages(moviesData.total_pages || 1);
      const g = (genresData.genres || []).find((x) => String(x.id) === String(genreId));
      setGenreName(g?.name || 'Genre');
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not load movies.';
      setError(msg);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [genreId]);

  useEffect(() => {
    load();
  }, [load]);

  async function loadMore() {
    if (loading || page >= totalPages) return;
    setLoading(true);
    setLoadMoreError(null);
    try {
      const next = page + 1;
      const data = await getMoviesByGenre(genreId, next);
      setMovies((prev) => [...prev, ...(data.results || [])]);
      setPage(next);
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

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <Link
            to="/genres"
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            All genres
          </Link>
          <div>
            <h1 className="font-display text-5xl gradient-text">{genreName}</h1>
            {movies.length > 0 && (
              <p className="text-sm text-muted-foreground">Showing {movies.length}+ titles</p>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-8">
            <ErrorBanner message={error} onRetry={load} />
          </div>
        )}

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
              <p className="py-12 text-center text-muted-foreground">No movies in this genre.</p>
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
                  className="rounded-full glass neon-border px-8 py-3 font-semibold text-neon-cyan disabled:opacity-50"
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
