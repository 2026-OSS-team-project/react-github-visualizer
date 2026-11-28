export const DEFAULT_USERNAME = 'pipitonelabs';
export const USERNAME_QUERY_KEY = 'user';

// GitHub usernames: 1-39 chars, alphanumeric or single hyphens, no leading/trailing hyphen
const USERNAME_PATTERN = /^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/;

export function isValidUsername(name) {
  return USERNAME_PATTERN.test(name);
}

// Reads ?user=<name> from the current URL; falls back to the default user
export function getUsernameFromUrl() {
  const value = new URLSearchParams(window.location.search).get(USERNAME_QUERY_KEY);
  return value?.trim() || DEFAULT_USERNAME;
}

// Pushes ?user=<name> into the address bar so the view can be shared and navigated back
export function pushUsernameToUrl(name) {
  const url = new URL(window.location.href);
  url.searchParams.set(USERNAME_QUERY_KEY, name);
  window.history.pushState(null, '', url);
}
