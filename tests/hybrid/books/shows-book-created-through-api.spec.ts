import { test, expect } from '../../../src/fixtures/books-ui.fixture.js';

test(
  'a book created through the API is listed on the Books page',
  { tag: '@TC-006' },
  async ({ booksWorkflow, booksPage }) => {
    const book = await test.step('Create a book through the API', () =>
      booksWorkflow.createValidBook());

    await test.step('Open the Books page', () => booksPage.open());

    const cells = booksPage.cellsOf(booksPage.rowByTitle(book.title));
    await expect(cells.nth(0)).toHaveText(book.title);
    await expect(cells.nth(1)).toHaveText(book.author);
    await expect(cells.nth(2)).toHaveText(book.price.toFixed(2));
  },
);
