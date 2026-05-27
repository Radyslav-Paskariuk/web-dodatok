/** TMDB image CDN — public URLs, no API key on the client. */
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function posterUrl(path, size = 'w500') {
  if (!path || typeof path !== 'string') return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function backdropUrl(path, size = 'original') {
  if (!path || typeof path !== 'string') return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}
