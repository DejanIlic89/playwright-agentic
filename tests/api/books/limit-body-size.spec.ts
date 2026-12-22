import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

const cases = [
  { bytes: 10_000, status: 201 },
  { bytes: 10_001, status: 413 },
];

for (const { bytes, status } of cases) {
  test(`POST /books answers ${status} to a body of ${bytes} bytes`, async ({
    booksWorkflow,
  }) => {
    // An ignored field pads the ASCII body to the exact size.
    const input = { ...createBookInput(), padding: '' };
    input.padding = 'x'.repeat(bytes - JSON.stringify(input).length);

    const response = await booksWorkflow.createBookFromBody(
      JSON.stringify(input),
    );

    expect(response.status()).toBe(status);
  });
}
