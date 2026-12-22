import { test, expect } from '@playwright/test';
import { normalizeBaseUrl } from '../../src/core/config/base-url.js';

const cases = [
  {
    name: 'no prefix and no trailing slash',
    input: 'http://example.test',
    expected: 'http://example.test/',
  },
  {
    name: 'no prefix and a trailing slash',
    input: 'http://example.test/',
    expected: 'http://example.test/',
  },
  {
    name: 'a prefix and no trailing slash',
    input: 'https://example.test/api/v1',
    expected: 'https://example.test/api/v1/',
  },
  {
    name: 'a prefix and a trailing slash',
    input: 'https://example.test/api/v1/',
    expected: 'https://example.test/api/v1/',
  },
  {
    name: 'a port and a prefix',
    input: 'http://127.0.0.1:8080/app',
    expected: 'http://127.0.0.1:8080/app/',
  },
];

for (const { name, input, expected } of cases) {
  test(`normalizes a base URL with ${name}`, () => {
    const normalized = normalizeBaseUrl(input);

    expect(normalized).toBe(expected);
    // Relative paths resolve under the prefix.
    expect(new URL('posts/1', normalized).href).toBe(`${expected}posts/1`);
    expect(new URL('./', normalized).href).toBe(expected);
  });
}
