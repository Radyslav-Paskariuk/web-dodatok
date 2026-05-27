import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, Play, Calendar } from 'lucide-react';
import { posterUrl } from '@/utils/images';
import { useFavorites } from '@/context/FavoritesContext';

export default function MovieCard({ movie, animationIndex = 0 }) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const [imageFailed, setImageFailed] = useState(false);

  const src = posterUrl(movie.poster_path);
  const year = movie.release_date?.split('-')[0];
  const rating = movie.vote_average?.toFixed(1);
  const favorite = isFavorite(movie.id);

  function handleFavoriteClick(e) {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(movie);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: animationIndex * 0.04 }}
      className="card-hover group relative cursor-pointer"
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-muted">
          {src && !imageFailed ? (
            <img
              src={src}
              alt={movie.title || 'Movie poster'}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-card text-4xl">
              🎬
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <motion.span
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className="flex h-14 w-14 items-center justify-center rounded-full glass-strong neon-border"
            >
              <Play className="h-6 w-6 fill-neon-cyan text-neon-cyan" />
            </motion.span>
          </div>

          <button
            type="button"
            onClick={handleFavoriteClick}
            className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full glass-strong transition-colors ${
              favorite ? 'text-red-500' : 'text-white/70 hover:text-red-400'
            }`}
            aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`h-4 w-4 ${favorite ? 'fill-red-500' : ''}`} />
          </button>

          <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full glass px-2 py-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold text-yellow-400">{rating}</span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span className="text-xs">{year}</span>
            </div>
          </div>
        </div>

        <div className="mt-2.5 px-0.5">
          <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-neon-cyan">
            {movie.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{year}</p>
        </div>
      </Link>
    </motion.div>
  );
}
