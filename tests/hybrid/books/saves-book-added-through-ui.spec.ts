import { test, expect } from '../../../src/fixtures/books-ui.fixture.js';
import { booksSchema } from '../../../src/api/schemas/book.schema.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

test(
  'a book added on the Books page is returned by the API',
  { tag: '@TC-007' },
  async ({ booksClient, booksWorkflow, booksPage }) => {
    const input = createBookInput();
    // The page returns no ID. Registered before submitting, so that a failure
    // at any later point still deletes the book.
    booksWorkflow.deleteByTitleAfterTest(input.title);

    await test.step('Add a book on the Books page', async () => {
      await booksPage.open();
      await booksPage.fillForm(input);
      await booksPage.addButton.click();
      await expect(booksPage.status).toHaveText('Book added.');
    });

    const response = await booksClient.listBooks();

    expect(response.status()).toBe(200);
    const books = booksSchema.parse(await response.json());
    expect(books.filter((book) => book.title === input.title)).toEqual([
      { id: expect.any(Number), ...input },
    ]);
  },
);
