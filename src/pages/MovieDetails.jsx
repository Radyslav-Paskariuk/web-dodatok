import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Heart, Clock, Calendar, ArrowLeft } from 'lucide-react';
import { ApiError, getMovieDetails } from '@/services/api';
import { backdropUrl, posterUrl } from '@/utils/images';
import { useFavorites } from '@/context/FavoritesContext';
import { addToWatchHistory } from '@/utils/watchHistory';
import TrailerModal from '@/components/movie/TrailerModal';
import MovieCard from '@/components/movie/MovieCard';
import ErrorBanner from '@/components/ui/ErrorBanner';
import PageTransition from '@/components/layout/PageTransition';
import RatingBadge from '@/components/movie/RatingBadge';

export default function MovieDetails() {
  const { id } = useParams();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    setMovie(null);
    try {
      const data = await getMovieDetails(id);
      setMovie(data);
      if (data) addToWatchHistory(data);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setNotFound(true);
      } else {
        const msg =
          e instanceof ApiError
            ? e.message
            : e instanceof Error
              ? e.message
              : 'Could not load movie.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
    window.scrollTo(0, 0);
  }, [load]);

  const trailer = movie?.videos?.results?.find((v) => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = movie?.credits?.cast?.slice(0, 12) || [];
  const similar = movie?.similar?.results?.slice(0, 6) || [];
  const director = movie?.credits?.crew?.find((c) => c.job === 'Director');
  const favorite = movie ? isFavorite(movie.id) : false;

  if (loading) {
    return (
      <PageTransition>
        <div className="min-h-screen">
          <div className="h-[60vh] animate-pulse bg-muted" />
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
            <div className="h-12 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-2xl px-4 py-24">
          <ErrorBanner message={error} onRetry={load} />
          <Link to="/movies" className="mt-6 inline-block text-neon-cyan hover:underline">
            ← Back to movies
          </Link>
        </div>
      </PageTransition>
    );
  }

  if (notFound || !movie) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-2xl px-4 py-24 text-center">
          <p className="text-muted-foreground">This movie could not be found.</p>
          <Link to="/movies" className="mt-4 inline-block text-neon-cyan hover:underline">
            Back to movies
          </Link>
        </div>
      </PageTransition>
    );
  }

  const backdrop = backdropUrl(movie.backdrop_path);
  const poster = posterUrl(movie.poster_path, 'w342');

  return (
    <PageTransition>
      <div className="relative -mt-16 h-[75vh] overflow-hidden">
        {backdrop ? (
          <motion.img
            initial={{ scale: 1.04, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9 }}
            src={backdrop}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-muted" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/35 to-transparent" />

        <Link
          to="/movies"
          className="absolute left-6 top-24 z-10 inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-end gap-8 md:flex-row">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="hidden w-48 flex-shrink-0 overflow-hidden rounded-2xl neon-border shadow-2xl md:block"
            >
              {poster ? (
                <img src={poster} alt={movie.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center bg-muted text-5xl">🎬</div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex-1"
            >
              <div className="mb-3 flex flex-wrap gap-2">
                {movie.genres?.map((g) => (
                  <Link key={g.id} to={`/genres/${g.id}`}>
                    <span className="inline-block rounded-full glass px-3 py-1 text-xs text-neon-cyan transition-all hover:neon-border">
                      {g.name}
                    </span>
                  </Link>
                ))}
              </div>
              <h1 className="font-display text-5xl leading-none text-foreground md:text-7xl">{movie.title}</h1>
              {movie.tagline && (
                <p className="mt-2 text-sm italic text-muted-foreground">&ldquo;{movie.tagline}&rdquo;</p>
              )}
              <div className="mb-5 mt-4 flex flex-wrap items-center gap-4">
                <RatingBadge rating={movie.vote_average} size="lg" />
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {movie.release_date?.split('-')[0]}
                </span>
                {movie.runtime ? (
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                  </span>
                ) : null}
                {director && (
                  <span className="text-sm text-muted-foreground">
                    Dir: <span className="text-foreground">{director.name}</span>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {trailer && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setTrailerKey(trailer.key)}
                    className="inline-flex items-center gap-2 rounded-full bg-neon-cyan px-6 py-3 font-bold text-background transition-shadow hover:shadow-[0_0_28px_rgba(0,229,255,0.45)]"
                  >
                    <Play className="h-5 w-5 fill-background" />
                    Trailer
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleFavorite(movie)}
                  className={`inline-flex items-center gap-2 rounded-full glass px-6 py-3 font-semibold transition-colors ${
                    favorite ? 'text-red-400 neon-border border-red-500/40' : 'text-muted-foreground hover:text-red-400'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${favorite ? 'fill-red-400' : ''}`} />
                  {favorite ? 'Saved' : 'Favorite'}
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-20 border-y border-white/5 glass-strong">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
          {['overview', 'cast', 'similar'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`relative whitespace-nowrap px-5 py-4 text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? 'text-neon-cyan' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {activeTab === tab && (
                <motion.span layoutId="movie-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan" />
              )}
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <TabPanel>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <h3 className="text-lg font-semibold text-foreground">Overview</h3>
                <p className="leading-relaxed text-muted-foreground">{movie.overview || 'No overview available.'}</p>
              </div>
              <div className="space-y-1">
                <InfoRow label="Status" value={movie.status} />
                <InfoRow label="Language" value={movie.original_language?.toUpperCase()} />
                <InfoRow label="Budget" value={movie.budget ? `$${(movie.budget / 1e6).toFixed(1)}M` : '—'} />
                <InfoRow label="Revenue" value={movie.revenue ? `$${(movie.revenue / 1e6).toFixed(1)}M` : '—'} />
                <InfoRow label="Votes" value={movie.vote_count?.toLocaleString()} />
              </div>
            </div>
          </TabPanel>
        )}

        {activeTab === 'cast' && (
          <TabPanel>
            <h3 className="mb-6 text-xl font-semibold text-foreground">Cast</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {cast.map((member, i) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="text-center"
                >
                  <div className="mb-2 aspect-square overflow-hidden rounded-xl glass">
                    {posterUrl(member.profile_path, 'w185') ? (
                      <img
                        src={posterUrl(member.profile_path, 'w185')}
                        alt={member.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-muted text-2xl">👤</div>
                    )}
                  </div>
                  <p className="truncate text-xs font-semibold text-foreground">{member.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.character}</p>
                </motion.div>
              ))}
            </div>
          </TabPanel>
        )}

        {activeTab === 'similar' && (
          <TabPanel>
            <h3 className="mb-6 text-xl font-semibold text-foreground">Similar</h3>
            {similar.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {similar.map((m, i) => (
                  <MovieCard key={m.id} movie={m} animationIndex={i} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No suggestions available.</p>
            )}
          </TabPanel>
        )}
      </div>

      <TrailerModal videoKey={trailerKey} onClose={() => setTrailerKey(null)} />
    </PageTransition>
  );
}

function TabPanel({ children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value ?? '—'}</span>
    </div>
  );
}
