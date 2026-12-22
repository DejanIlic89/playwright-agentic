// Validates a base URL and returns it with a trailing slash, so that relative
// paths such as `posts/1` keep any path prefix when resolved against it.
// Input that the URL parser would silently rewrite is rejected.
// Error messages never include the value, which could contain credentials.
export function normalizeBaseUrl(value: string): string {
  if (value === '') {
    throw new Error('must not be empty');
  }
  if (/[\s\p{Cc}]/u.test(value)) {
    throw new Error('must not contain whitespace or control characters');
  }
  if (value.includes('\\')) {
    throw new Error('must not contain backslashes');
  }

  const parts = /^https?:\/\/([^/?#]+)([^?#]*)/i.exec(value);
  if (!parts || !URL.canParse(value)) {
    throw new Error('must be a valid HTTP or HTTPS URL');
  }

  const [, authority, path] = parts;
  if (authority.includes('@')) {
    throw new Error('must not contain credentials');
  }
  if (value.includes('?') || value.includes('#')) {
    throw new Error('must not contain a query or fragment');
  }
  if (path.includes('//')) {
    throw new Error('must not contain repeated slashes in the path');
  }
  // %2e is an encoded dot, which the URL parser also treats as a dot segment.
  if (/\/(\.|%2e){1,2}(\/|$)/i.test(path)) {
    throw new Error('must not contain "." or ".." path segments');
  }

  const url = new URL(value);
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
  }
  return url.href;
}
