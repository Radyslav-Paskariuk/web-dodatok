const STORAGE_KEY = 'movie_catalog_watch_history';
const MAX_ITEMS = 20;

export function getWatchHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addToWatchHistory(movie) {
  const without = getWatchHistory().filter((m) => m.id !== movie.id);
  const entry = { ...movie, watchedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...without].slice(0, MAX_ITEMS)));
}

export function clearWatchHistory() {
  localStorage.setItem(STORAGE_KEY, '[]');
}
