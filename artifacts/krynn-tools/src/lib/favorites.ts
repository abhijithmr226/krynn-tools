/**
 * Favorites & Recently Used Tools Manager (LocalStorage-backed)
 */

const FAVORITES_KEY = 'krynn_favorite_tools';
const RECENT_KEY = 'krynn_recent_tools';

export function getFavoriteSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isFavorite(slug: string): boolean {
  return getFavoriteSlugs().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const favorites = getFavoriteSlugs();
    const index = favorites.indexOf(slug);
    let updated: string[];
    let isNowFav = false;

    if (index >= 0) {
      updated = favorites.filter(s => s !== slug);
    } else {
      updated = [slug, ...favorites];
      isNowFav = true;
    }

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('krynn_favorites_updated'));
    return isNowFav;
  } catch {
    return false;
  }
}

export function getRecentSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordRecentTool(slug: string) {
  if (typeof window === 'undefined') return;
  try {
    const recent = getRecentSlugs().filter(s => s !== slug);
    const updated = [slug, ...recent].slice(0, 10);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('krynn_recent_updated'));
  } catch {}
}
