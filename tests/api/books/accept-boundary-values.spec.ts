import { randomUUID } from 'node:crypto';
import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

const longestText = () => randomUUID().padEnd(200, 'x');

const cases = [
  {
    name: 'a title of 200 characters',
    values: () => ({ title: longestText() }),
  },
  {
    name: 'an author of 200 characters',
    values: () => ({ author: longestText() }),
  },
  { name: 'the lowest price', values: () => ({ price: 0.01 }) },
  { name: 'the highest price', values: () => ({ price: 1_000_000_000 }) },
];

for (const { name, values } of cases) {
  test(`POST /books accepts ${name}`, async ({ booksWorkflow }) => {
    const input = createBookInput(values());

    const response = await booksWorkflow.createBook(input);

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject(input);
  });
}
