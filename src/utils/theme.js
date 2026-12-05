const STORAGE_KEY = 'theme';
const QUERY_KEY = 'theme';
const isTheme = (value) => value === 'dark' || value === 'light';

// ?theme= from a shared link wins, then the visitor's saved choice, then the OS setting
export function getInitialDarkMode() {
  const fromUrl = new URLSearchParams(window.location.search).get(QUERY_KEY);
  if (isTheme(fromUrl)) return fromUrl === 'dark';

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isTheme(saved)) return saved === 'dark';
  } catch {
    // Storage can be blocked; fall through to the OS setting
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

// Only called when the visitor toggles, so opening a link never overwrites their choice
export function saveTheme(darkMode) {
  try {
    localStorage.setItem(STORAGE_KEY, darkMode ? 'dark' : 'light');
  } catch {
    // Not being able to remember the choice is not an error worth showing
  }

  // Drop ?theme= so that a reload keeps the new choice
  const url = new URL(window.location.href);
  if (url.searchParams.has(QUERY_KEY)) {
    url.searchParams.delete(QUERY_KEY);
    window.history.replaceState(null, '', url);
  }
}

// Link to one user's card, shown to the recipient in the same theme
export function getShareUrl(username, darkMode) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set('user', username);
  url.searchParams.set(QUERY_KEY, darkMode ? 'dark' : 'light');
  return url.href;
}
