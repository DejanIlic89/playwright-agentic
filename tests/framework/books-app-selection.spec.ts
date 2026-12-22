import { test, expect } from '@playwright/test';
import { selectExternalBooksApp } from '../../src/core/config/books-app.js';

const ui = 'http://books.test/';
const api = 'http://books.test/api/';

test('an external Books app needs both URLs or neither', () => {
  expect(selectExternalBooksApp(undefined, undefined)).toBeUndefined();
  expect(selectExternalBooksApp(ui, api)).toEqual({
    uiBaseUrl: ui,
    apiBaseUrl: api,
  });
  expect(() => selectExternalBooksApp(ui, undefined)).toThrow('set together');
  expect(() => selectExternalBooksApp(undefined, api)).toThrow('set together');
});
