import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Search, LayoutGrid } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center overflow-hidden px-4 pt-16">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/3 top-1/4 h-72 w-72 animate-float rounded-full bg-neon-cyan/5 blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 h-96 w-96 animate-float rounded-full bg-neon-purple/5 blur-3xl [animation-delay:1s]" />
      </div>

      <div className="relative mx-auto max-w-lg text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', duration: 0.8, bounce: 0.35 }}
          className="relative mb-8"
        >
          <div className="select-none font-display text-[160px] leading-none gradient-text opacity-20 md:text-[180px]">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-7xl">🎬</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h1 className="font-display text-4xl text-foreground">Page not found</h1>
          <p className="leading-relaxed text-muted-foreground">
            This URL is not part of the app. Check the address or use the links below.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-neon-cyan px-6 py-3 font-bold text-background transition-shadow hover:shadow-[0_0_28px_rgba(0,229,255,0.45)]"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 rounded-full glass neon-border px-6 py-3 font-semibold text-neon-cyan"
            >
              <Search className="h-4 w-4" />
              Search
            </Link>
            <Link
              to="/movies"
              className="inline-flex items-center gap-2 rounded-full glass px-6 py-3 font-semibold text-muted-foreground hover:text-foreground"
            >
              <LayoutGrid className="h-4 w-4" />
              Movies
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
