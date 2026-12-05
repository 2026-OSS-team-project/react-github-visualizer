import { defaultUrlTransform } from 'react-markdown';

// The API returns the file as base64; decode as UTF-8 so non-ASCII text (e.g. Korean) survives
export function decodeBase64Utf8(content) {
  const bytes = Uint8Array.from(atob(content.replace(/\s/g, '')), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function isMarkdownFile(name) {
  return /\.(md|markdown|mdown|mkdn)$/i.test(name);
}

// Relative paths in a README point into the repository, not into this site.
// Images resolve against the raw file URL, links against the GitHub page.
export function createUrlTransform({ path, download_url: rawUrl, html_url: pageUrl }) {
  return (url, key) => {
    const base = key === 'src' || key === 'poster' ? rawUrl : pageUrl;
    const encodedPath = path.split('/').map(encodeURIComponent).join('/');
    try {
      // A leading slash means "from the repository root"
      const resolved = url.startsWith('/') && !url.startsWith('//')
        ? new URL(url.slice(1), base.slice(0, -encodedPath.length))
        : new URL(url, base);
      return defaultUrlTransform(resolved.href);
    } catch {
      return defaultUrlTransform(url);
    }
  };
}

// Plain-text opening of a README for the repository list: headings, badges,
// images, tables and code blocks are dropped so that the prose shows first.
export function extractPreview(source, maxLength = 200) {
  const markup = source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1.*$/gm, '')
    // Keep inline code such as `Array<string>` from being read as an HTML tag
    .replace(/`([^`\n]*)`/g, (_, code) => code.replace(/&/g, '&amp;').replace(/</g, '&lt;'))
    .replace(/!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])/g, '')
    .replace(/<h([1-6])\b[\s\S]*?<\/h\1>/gi, '')
    .replace(/^.+\n(=+|-+)[ \t]*$/gm, '')
    .replace(/^[ \t]*#{1,6}[ \t].*$/gm, '')
    .replace(/^[ \t]*\|.*$/gm, '')
    .replace(/^[ \t]*\[[^\]]+\]:[ \t].*$/gm, '')
    .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, '$1')
    .replace(/^[ \t]*(>|[-*+][ \t]|\d+\.[ \t])[ \t]*/gm, '')
    .replace(/\*\*|__|~~/g, '')
    // *italic*, but not a lone asterisk as in `*.js`
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,:;!?]|$)/gm, '$1$2');

  // DOMParser strips the remaining HTML without running or loading anything
  const text = new DOMParser()
    .parseFromString(markup, 'text/html')
    .body.textContent.replace(/\s+/g, ' ')
    .trim();

  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;
}
