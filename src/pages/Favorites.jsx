import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from '@/components/movie/MovieCard';
import PageTransition from '@/components/layout/PageTransition';
import { useFavorites } from '@/context/FavoritesContext';

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites();

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="mb-2 flex items-center gap-3">
            <Heart className="h-8 w-8 fill-red-400 text-red-400" />
            <h1 className="font-display text-5xl gradient-text">Favorites</h1>
          </div>
          <p className="text-muted-foreground">
            {favorites.length} saved {favorites.length === 1 ? 'title' : 'titles'}
          </p>
        </div>

        {favorites.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-24 text-center"
          >
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full glass">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-3 text-2xl font-semibold text-foreground">Nothing saved yet</h3>
            <p className="mb-6 text-muted-foreground">Save movies from the catalog or details page</p>
            <Link
              to="/movies"
              className="inline-block rounded-full glass neon-border px-8 py-3 font-semibold text-neon-cyan transition-all hover:neon-glow"
            >
              Browse movies
            </Link>
          </motion.div>
        )}

        <AnimatePresence mode="popLayout">
          {favorites.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {favorites.map((movie, i) => (
                <motion.div
                  key={movie.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ delay: i * 0.04 }}
                  className="group/fav relative"
                >
                  <MovieCard movie={movie} animationIndex={i} />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeFavorite(movie.id);
                    }}
                    className="absolute left-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-red-500/30 bg-red-500/20 opacity-0 transition-opacity group-hover/fav:opacity-100"
                    title="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
