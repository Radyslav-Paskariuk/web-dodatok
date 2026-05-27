import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Film, Clock, Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { posterUrl } from '@/utils/images';
import { getWatchHistory, clearWatchHistory } from '@/utils/watchHistory';
import PageTransition from '@/components/layout/PageTransition';
import { useFavorites } from '@/context/FavoritesContext';

/**
 * Profile area: local favorites and watch history.
 * Replace the placeholder block with real user data when your auth API is ready.
 */
export default function Profile() {
  const { favorites } = useFavorites();
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('favorites');

  useEffect(() => {
    setHistory(getWatchHistory());
  }, []);

  function clearHistory() {
    clearWatchHistory();
    setHistory([]);
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl glass-strong p-8"
        >
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <div className="relative flex-shrink-0">
              <div className="flex h-28 w-28 items-center justify-center rounded-full neon-border bg-muted text-4xl">
                <User className="h-14 w-14 text-muted-foreground" />
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-bold text-foreground">Your profile</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Display name, email, and account stats can be loaded here from your backend API (e.g. after login).
              </p>
            </div>
            <div className="flex gap-8">
              <Stat icon={Film} label="History" value={history.length} />
              <Stat icon={Heart} label="Favorites" value={favorites.length} />
            </div>
          </div>
        </motion.section>

        <div className="overflow-hidden rounded-2xl glass-strong">
          <div className="flex border-b border-white/5">
            <TabButton active={tab === 'favorites'} onClick={() => setTab('favorites')} icon={Heart} label="Favorites" />
            <TabButton active={tab === 'history'} onClick={() => setTab('history')} icon={Clock} label="History" />
          </div>

          <div className="p-6">
            {tab === 'favorites' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {favorites.length === 0 ? (
                  <Empty message="No favorites yet" hint="Save movies from cards or details" to="/movies" cta="Browse" />
                ) : (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                    {favorites.slice(0, 12).map((movie, i) => (
                      <Link key={movie.id} to={`/movie/${movie.id}`}>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.03 }}
                          className="aspect-[2/3] overflow-hidden rounded-xl"
                        >
                          <img
                            src={posterUrl(movie.poster_path, 'w185') || undefined}
                            alt={movie.title}
                            className="h-full w-full object-cover transition-transform hover:scale-105"
                          />
                        </motion.div>
                      </Link>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'history' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{history.length} recently viewed</p>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={clearHistory}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  )}
                </div>
                {history.length === 0 ? (
                  <Empty message="No history" hint="Open a movie page to record a visit" to="/movies" cta="Movies" />
                ) : (
                  <ul className="space-y-3">
                    {history.map((movie, i) => (
                      <motion.li
                        key={`${movie.id}-${i}`}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <Link to={`/movie/${movie.id}`}>
                          <div className="flex items-center gap-4 rounded-xl glass p-3 transition-colors hover:neon-border">
                            <div className="h-16 w-12 flex-shrink-0 overflow-hidden rounded-lg">
                              <img
                                src={posterUrl(movie.poster_path, 'w92') || undefined}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-foreground">{movie.title}</p>
                              <p className="text-xs text-muted-foreground">{movie.release_date?.split('-')[0]}</p>
                            </div>
                          </div>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl glass">
        <Icon className="h-4 w-4 text-neon-cyan" />
      </div>
      <div className="text-xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-1 items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
        active ? 'text-neon-cyan' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {active && (
        <motion.span layoutId="profile-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan" />
      )}
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function Empty({ message, hint, to, cta }) {
  return (
    <div className="py-12 text-center">
      <p className="text-muted-foreground">{message}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <Link to={to} className="mt-3 inline-block text-sm text-neon-cyan hover:underline">
        {cta}
      </Link>
    </div>
  );
}
