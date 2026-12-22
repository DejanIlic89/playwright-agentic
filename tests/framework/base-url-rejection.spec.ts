import { test, expect } from '@playwright/test';
import { normalizeBaseUrl } from '../../src/core/config/base-url.js';

const cases = [
  { name: 'an empty value', input: '', message: 'empty' },
  { name: 'no scheme', input: 'example.test', message: 'HTTP or HTTPS' },
  {
    name: 'another scheme',
    input: 'ftp://example.test',
    message: 'HTTP or HTTPS',
  },
  {
    name: 'no slashes after the scheme',
    input: 'http:example.test',
    message: 'HTTP or HTTPS',
  },
  {
    name: 'an empty host',
    input: 'http:///example.test',
    message: 'HTTP or HTTPS',
  },
  {
    name: 'an invalid port',
    input: 'http://example.test:port',
    message: 'HTTP or HTTPS',
  },
  {
    name: 'surrounding whitespace',
    input: ' http://example.test',
    message: 'whitespace',
  },
  {
    name: 'a tab inside',
    input: 'http://exam\tple.test',
    message: 'whitespace',
  },
  {
    name: 'a backslash',
    input: 'http://example.test\\api',
    message: 'backslashes',
  },
  {
    name: 'credentials',
    input: 'http://user:secret@example.test',
    message: 'credentials',
  },
  {
    name: 'a query',
    input: 'http://example.test/api?key=1',
    message: 'query or fragment',
  },
  {
    name: 'an empty fragment',
    input: 'http://example.test/api#',
    message: 'query or fragment',
  },
  {
    name: 'repeated slashes',
    input: 'http://example.test/api//v1',
    message: 'repeated slashes',
  },
  {
    name: 'a parent segment',
    input: 'http://example.test/api/../v1',
    message: 'path segments',
  },
  {
    name: 'an encoded dot segment',
    input: 'http://example.test/api/%2E',
    message: 'path segments',
  },
];

for (const { name, input, message } of cases) {
  test(`rejects a base URL with ${name}`, () => {
    expect(() => normalizeBaseUrl(input)).toThrow(message);
  });
}
