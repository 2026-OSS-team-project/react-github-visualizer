// GitHub language name -> shields.io (Simple Icons) logo, where they differ or exist.
// Languages missing here (e.g. C#) get a text-only badge.
const LOGOS = {
  Astro: 'astro', C: 'c', 'C++': 'cplusplus', Clojure: 'clojure', CMake: 'cmake', CSS: 'css',
  Dart: 'dart', Dockerfile: 'docker', Elixir: 'elixir', Go: 'go', Haskell: 'haskell',
  HTML: 'html5', Java: 'openjdk', JavaScript: 'javascript', Julia: 'julia',
  'Jupyter Notebook': 'jupyter', Kotlin: 'kotlin', Lua: 'lua', MDX: 'mdx',
  'Objective-C': 'apple', Perl: 'perl', PHP: 'php', Python: 'python', R: 'r', Ruby: 'ruby',
  Rust: 'rust', Scala: 'scala', SCSS: 'sass', Shell: 'gnubash', Solidity: 'solidity',
  Svelte: 'svelte', Swift: 'swift', TypeScript: 'typescript', Vue: 'vuedotjs', Zig: 'zig',
};

const TOP_COUNT = 5;

// "Frequently used" = used in the most repositories; code size only breaks ties
export function getTopLanguages(languages) {
  return [...languages]
    .sort((a, b) => b.repositories - a.repositories || b.bytes - a.bytes)
    .slice(0, TOP_COUNT);
}

// White logos disappear on light colors such as JavaScript yellow
function isLight(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

export function getBadgeUrl({ name, color }) {
  const hex = color?.replace('#', '') || '555555';
  // In a shields.io path "-" separates fields and "_" means a space, so both are doubled
  const label = encodeURIComponent(name.replace(/-/g, '--').replace(/_/g, '__').replace(/ /g, '_'));
  const url = new URL(`https://img.shields.io/badge/${label}-${hex}`);
  url.searchParams.set('style', 'for-the-badge');
  if (LOGOS[name]) {
    url.searchParams.set('logo', LOGOS[name]);
    url.searchParams.set('logoColor', isLight(hex) ? 'black' : 'white');
  }
  return url.href;
}
