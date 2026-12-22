import { randomUUID } from 'node:crypto';
import type { BookInput } from '../api/schemas/book.schema.js';

// The title is unique, so tests can share one store without colliding.
export function createBookInput(overrides: Partial<BookInput> = {}): BookInput {
  return {
    title: `Book ${randomUUID()}`,
    author: 'Test Author',
    price: 9.99,
    ...overrides,
  };
}
