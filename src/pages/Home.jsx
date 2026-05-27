import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Info, Flame } from 'lucide-react';
import { ApiError, getPopularMovies } from '@/services/api';
import { backdropUrl, posterUrl } from '@/utils/images';
import MovieCarousel from '@/components/movie/MovieCarousel';
import MovieCard from '@/components/movie/MovieCard';
import { SkeletonGrid } from '@/components/ui/SkeletonGrid';
import ErrorBanner from '@/components/ui/ErrorBanner';
import PageTransition from '@/components/layout/PageTransition';
import RatingBadge from '@/components/movie/RatingBadge';

export default function Home() {
  const [popular, setPopular] = useState([]);
  const [popularMore, setPopularMore] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page1 = await getPopularMovies(1);
      const list = page1.results || [];
      setPopular(list);

      try {
        const page2 = await getPopularMovies(2);
        const extra = (page2.results || []).slice(0, 12);
        setPopularMore(extra);
      } catch {
        setPopularMore(list.slice(0, 12));
      }
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not load movies.';
      setError(msg);
      setPopular([]);
      setPopularMore([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const featured = popular[0] || null;
  const backdrop = featured ? backdropUrl(featured.backdrop_path) : null;
  const thumbStrip = popular.slice(1, 5);
  const gridMovies = popularMore.length > 0 ? popularMore : popular.slice(0, 12);

  return (
    <PageTransition>
      <div className="relative -mt-16 flex min-h-screen items-center overflow-hidden">
        <div className="absolute inset-0">
          {loading && (
            <div className="h-full w-full animate-pulse bg-muted" aria-hidden />
          )}
          {!loading && backdrop && (
            <motion.img
              initial={{ scale: 1.08, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
              src={backdrop}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8">
          {error && (
            <div className="mb-8 max-w-2xl">
              <ErrorBanner message={error} onRetry={load} />
            </div>
          )}

          {!error && featured && (
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="max-w-2xl"
            >
              <div className="mb-4 flex items-center gap-2">
                <Flame className="h-4 w-4 text-neon-cyan" />
                <span className="text-sm font-semibold uppercase tracking-widest text-neon-cyan">
                  Popular right now
                </span>
              </div>
              <h1 className="font-display text-6xl leading-none text-foreground md:text-8xl">{featured.title}</h1>
              <div className="mb-5 mt-4 flex flex-wrap items-center gap-3">
                <RatingBadge rating={featured.vote_average} size="md" />
                <span className="text-muted-foreground">{featured.release_date?.split('-')[0]}</span>
              </div>
              <p className="mb-8 max-w-xl text-base leading-relaxed text-muted-foreground line-clamp-3">
                {featured.overview}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link to={`/movie/${featured.id}`}>
                  <motion.span
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-full bg-neon-cyan px-6 py-3 font-bold text-background transition-shadow hover:shadow-[0_0_28px_rgba(0,229,255,0.45)]"
                  >
                    <Play className="h-5 w-5 fill-background" />
                    Details
                  </motion.span>
                </Link>
                <Link to={`/movie/${featured.id}`}>
                  <motion.span
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-full glass neon-border px-6 py-3 font-semibold text-foreground transition-colors hover:text-neon-cyan"
                  >
                    <Info className="h-5 w-5" />
                    More info
                  </motion.span>
                </Link>
              </div>
            </motion.div>
          )}

          {!error && !featured && loading && (
            <div className="max-w-2xl space-y-4 animate-pulse">
              <div className="h-6 w-48 rounded bg-muted" />
              <div className="h-20 w-full rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
            </div>
          )}

          {!error && !featured && !loading && (
            <p className="text-muted-foreground">No popular movies returned.</p>
          )}
        </div>

        {!error && (
          <div className="absolute right-8 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-3 xl:flex">
            {thumbStrip.map((movie, i) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.08 }}
              >
                <Link to={`/movie/${movie.id}`}>
                  <div
                    className={`relative h-28 w-20 overflow-hidden rounded-xl glass neon-border transition-transform hover:scale-105 ${
                      featured?.id === movie.id ? 'ring-2 ring-neon-cyan' : ''
                    }`}
                  >
                    {posterUrl(movie.poster_path, 'w185') ? (
                      <img
                        src={posterUrl(movie.poster_path, 'w185')}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-muted text-2xl">🎬</div>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pb-20 sm:px-6 lg:px-8">
        <section>
          <div className="mb-6 flex items-center gap-3">
            <Flame className="h-6 w-6 text-neon-cyan" />
            <h2 className="font-display text-3xl gradient-text">Popular movies</h2>
          </div>
          {loading && popular.length === 0 ? (
            <div className="flex gap-4 overflow-hidden pb-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 w-36 flex-shrink-0 animate-pulse rounded-xl bg-muted sm:w-44" />
              ))}
            </div>
          ) : (
            <MovieCarousel movies={popular} />
          )}
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Flame className="h-6 w-6 text-neon-purple" />
              <h2 className="font-display text-3xl text-foreground">
                More <span className="gradient-text">popular</span>
              </h2>
            </div>
            <Link to="/movies" className="text-sm font-medium text-neon-cyan hover:underline">
              Browse &amp; filter →
            </Link>
          </div>
          {loading && gridMovies.length === 0 ? (
            <SkeletonGrid count={12} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {gridMovies.map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} animationIndex={i} />
              ))}
            </div>
          )}
        </section>
      </div>
    </PageTransition>
  );
}
