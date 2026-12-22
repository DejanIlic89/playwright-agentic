import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { BookInput } from '../schemas/book.schema.js';

// Loosely typed, so that tests can also send invalid and unknown values.
export type BookPayload = { [Field in keyof BookInput]?: unknown } & {
  [field: string]: unknown;
};

// Paths are relative (no leading slash) to keep a path prefix of the base URL.
export class BooksClient {
  constructor(private readonly request: APIRequestContext) {}

  listBooks(): Promise<APIResponse> {
    return this.request.get('books');
  }

  getBook(bookId: number | string): Promise<APIResponse> {
    return this.request.get(`books/${bookId}`);
  }

  createBook(payload: BookPayload): Promise<APIResponse> {
    return this.request.post('books', { data: payload });
  }

  // Sends the bytes as they are, for bodies that are not valid book JSON.
  createBookFromBody(
    body: string,
    contentType = 'application/json',
  ): Promise<APIResponse> {
    return this.request.post('books', {
      data: Buffer.from(body),
      headers: { 'Content-Type': contentType },
    });
  }

  replaceBook(
    bookId: number | string,
    payload: BookPayload,
  ): Promise<APIResponse> {
    return this.request.put(`books/${bookId}`, { data: payload });
  }

  deleteBook(bookId: number | string): Promise<APIResponse> {
    return this.request.delete(`books/${bookId}`);
  }
}
