import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import MovieCard from './MovieCard';

export default function MovieCarousel({ movies = [] }) {
  const scrollRef = useRef(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  function scrollByDirection(direction) {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 280, behavior: 'smooth' });
  }

  function updateArrows() {
    const el = scrollRef.current;
    if (!el) return;
    setShowLeft(el.scrollLeft > 8);
    setShowRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }

  useEffect(() => {
    updateArrows();
  }, [movies.length]);

  return (
    <div className="group/carousel relative">
      <div className="relative">
        {showLeft && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => scrollByDirection(-1)}
            className="absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-x-3 -translate-y-1/2 items-center justify-center rounded-full glass-strong text-foreground transition-colors hover:text-neon-cyan"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5" />
          </motion.button>
        )}
        <div
          ref={scrollRef}
          onScroll={updateArrows}
          className="scrollbar-hide flex gap-4 overflow-x-auto pb-2"
        >
          {movies.map((movie, i) => (
            <div key={movie.id} className="w-36 flex-shrink-0 sm:w-44">
              <MovieCard movie={movie} animationIndex={i} />
            </div>
          ))}
        </div>
        {showRight && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => scrollByDirection(1)}
            className="absolute right-0 top-1/2 z-10 flex h-10 w-10 translate-x-3 -translate-y-1/2 items-center justify-center rounded-full glass-strong text-foreground transition-colors hover:text-neon-cyan"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
