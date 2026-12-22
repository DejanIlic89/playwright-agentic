import { BooksPage } from '../ui/pages/books.page.js';
import { test as base, expect } from './books.fixture.js';

type BooksUiFixtures = {
  booksPage: BooksPage;
};

export const test = base.extend<BooksUiFixtures>({
  baseURL: async ({ booksApp }, use) => {
    await use(booksApp.uiBaseUrl);
  },

  // Listing cleanup first closes the page and its context before cleanup runs,
  // so the page cannot create anything after its data has been deleted. The
  // browser is worker-scoped and stays open for the next test.
  booksPage: async ({ cleanup: _, page }, use) => {
    await use(new BooksPage(page));
  },
});

export { expect };
