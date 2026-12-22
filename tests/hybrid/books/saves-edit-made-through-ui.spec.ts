import { test, expect } from '../../../src/fixtures/books-ui.fixture.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

test(
  'an edit made on the Books page is returned by the API',
  { tag: '@TC-008' },
  async ({ booksClient, booksWorkflow, booksPage }) => {
    const book = await test.step('Create a book through the API', () =>
      booksWorkflow.createValidBook());
    // A new unique title shows that every field was replaced.
    const changes = createBookInput({ author: 'New Author', price: 12.5 });

    await test.step('Edit the book on the Books page', async () => {
      await booksPage.open();
      await booksPage.startEdit(book.title);
      await booksPage.fillForm(changes);
      await booksPage.saveButton.click();
      await expect(booksPage.status).toHaveText('Book updated.');
    });

    const response = await booksClient.getBook(book.id);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ id: book.id, ...changes });
  },
);
