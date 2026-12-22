import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { bookSchema } from '../../../src/api/schemas/book.schema.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

test('POST /books ignores unknown fields and a supplied id', async ({
  booksWorkflow,
}) => {
  const input = createBookInput();
  const suppliedId = 999_999_999;

  const response = await booksWorkflow.createBook({
    ...input,
    id: suppliedId,
    isbn: 'ignored',
  });

  expect(response.status()).toBe(201);
  const body: unknown = await response.json();
  const { id } = bookSchema.parse(body);
  expect(id).not.toBe(suppliedId);
  expect(body).toEqual({ id, ...input });
});
