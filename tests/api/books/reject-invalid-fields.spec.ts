import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { errorSchema } from '../../../src/api/schemas/book.schema.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

const cases = [
  { name: 'a missing title', values: { title: undefined }, field: 'title' },
  { name: 'a blank title', values: { title: '   ' }, field: 'title' },
  { name: 'a numeric title', values: { title: 5 }, field: 'title' },
  {
    name: 'a title of 201 characters',
    values: { title: 'x'.repeat(201) },
    field: 'title',
  },
  { name: 'a missing author', values: { author: undefined }, field: 'author' },
  { name: 'a blank author', values: { author: '' }, field: 'author' },
  {
    name: 'an author of 201 characters',
    values: { author: 'x'.repeat(201) },
    field: 'author',
  },
  { name: 'a missing price', values: { price: undefined }, field: 'price' },
  { name: 'a text price', values: { price: '5' }, field: 'price' },
  { name: 'a price of zero', values: { price: 0 }, field: 'price' },
  { name: 'a negative price', values: { price: -1 }, field: 'price' },
  { name: 'a price below 0.01', values: { price: 0.009 }, field: 'price' },
  {
    name: 'a price with three decimals',
    values: { price: 1.005 },
    field: 'price',
  },
  {
    name: 'a price above the maximum',
    values: { price: 1_000_000_000.01 },
    field: 'price',
  },
];

for (const { name, values, field } of cases) {
  test(`POST /books rejects ${name}`, async ({ booksWorkflow }) => {
    const response = await booksWorkflow.createBook({
      ...createBookInput(),
      ...values,
    });

    expect(response.status()).toBe(400);
    const { error } = errorSchema.parse(await response.json());
    expect(error).toContain(field);
  });
}
