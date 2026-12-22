import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { errorSchema } from '../../../src/api/schemas/book.schema.js';

const cases = [
  { name: 'malformed JSON', body: '{', type: 'application/json', status: 400 },
  { name: 'a JSON array', body: '[]', type: 'application/json', status: 400 },
  { name: 'JSON null', body: 'null', type: 'application/json', status: 400 },
  { name: 'plain text', body: 'Dune', type: 'text/plain', status: 415 },
];

for (const { name, body, type, status } of cases) {
  test(`POST /books rejects ${name}`, async ({ booksWorkflow }) => {
    const response = await booksWorkflow.createBookFromBody(body, type);

    expect(response.status()).toBe(status);
    errorSchema.parse(await response.json());
  });
}
