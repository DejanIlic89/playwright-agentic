import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { bookSchema } from '../../../src/api/schemas/book.schema.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

test('POST /books creates a book that can be read back', async ({
  booksClient,
  booksWorkflow,
}) => {
  const input = createBookInput();

  const response = await booksWorkflow.createBook(input);

  expect(response.status()).toBe(201);
  const book = bookSchema.parse(await response.json());
  expect(book).toEqual({ id: book.id, ...input });
  expect(response.headers()['location']).toBe(`books/${book.id}`);

  const stored = await booksClient.getBook(book.id);
  expect(stored.status()).toBe(200);
  expect(await stored.json()).toEqual(book);
});
