import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Heart,
  Film,
  LayoutGrid,
  User,
  Home,
  Menu,
  X,
  Clapperboard,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/movies', label: 'Movies', icon: LayoutGrid },
  { to: '/genres', label: 'Genres', icon: Film, matchPrefix: '/genres' },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
];

function linkActive(pathname, { to, matchPrefix }) {
  if (matchPrefix) return pathname === to || pathname.startsWith(`${to}/`);
  return pathname === to;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  function submitSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
      setSearchQuery('');
    }
  }

  return (
    <>
      <motion.nav
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`fixed left-0 right-0 top-0 z-50 transition-shadow duration-300 ${
          scrolled ? 'glass-strong shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple">
              <Clapperboard className="h-4 w-4 text-background" />
            </div>
            <span className="font-display text-xl gradient-text">Movie Catalog Pro</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map(({ to, label, icon: Icon, matchPrefix }) => {
              const active = linkActive(location.pathname, { to, matchPrefix });
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active ? 'text-neon-cyan' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg glass neon-border"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={toggleTheme}
              className="glass rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <form onSubmit={submitSearch}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies…"
                  className="glass w-48 rounded-full py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:w-64 focus:outline-none focus:neon-border"
                />
              </div>
            </form>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="glass rounded-lg p-2 text-muted-foreground hover:text-foreground md:hidden"
            aria-expanded={mobileOpen}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed bottom-0 right-0 top-0 z-40 flex w-[min(100%,18rem)] flex-col gap-1 border-l border-white/10 glass-strong pt-20"
          >
            <div className="mb-3 flex items-center justify-between px-4">
              <span className="text-xs font-medium text-muted-foreground">Theme</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="glass rounded-full p-2 text-muted-foreground"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>
            <form onSubmit={submitSearch} className="mb-4 px-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search…"
                  className="glass w-full rounded-full py-2 pl-9 pr-4 text-sm focus:outline-none"
                />
              </div>
            </form>
            {LINKS.map(({ to, label, icon: Icon, matchPrefix }) => {
              const active = linkActive(location.pathname, { to, matchPrefix });
              return (
                <Link
                  key={to}
                  to={to}
                  className={`mx-2 flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                    active ? 'glass neon-border text-neon-cyan' : 'text-muted-foreground hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{label}</span>
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
