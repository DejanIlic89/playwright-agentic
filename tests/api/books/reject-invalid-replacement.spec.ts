import { test, expect } from '../../../src/fixtures/books.fixture.js';

test('PUT /books/{id} leaves the book unchanged when a field is invalid', async ({
  booksClient,
  booksWorkflow,
}) => {
  const book = await booksWorkflow.createValidBook();

  const response = await booksClient.replaceBook(book.id, {
    title: book.title,
    author: book.author,
    price: 0,
  });

  expect(response.status()).toBe(400);
  const stored = await booksClient.getBook(book.id);
  expect(await stored.json()).toEqual(book);
});
