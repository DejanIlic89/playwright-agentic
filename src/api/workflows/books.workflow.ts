import type { APIResponse } from '@playwright/test';
import { z } from 'zod';
import type { CleanupRegistry } from '../../core/cleanup/cleanup-registry.js';
import { createBookInput } from '../../testdata/book.factory.js';
import type { BookPayload, BooksClient } from '../clients/books.client.js';
import {
  bookIdSchema,
  bookSchema,
  type Book,
  type BookInput,
} from '../schemas/book.schema.js';

// Creates books and makes sure each one is deleted after the test.
export class BooksWorkflow {
  constructor(
    private readonly client: BooksClient,
    private readonly cleanup: CleanupRegistry,
  ) {}

  // The create methods return the raw response whatever its status, and
  // register anything that was created before the caller can assert on it.
  async createBook(payload: BookPayload): Promise<APIResponse> {
    return this.registerIfCreated(await this.client.createBook(payload));
  }

  async createBookFromBody(
    body: string,
    contentType?: string,
  ): Promise<APIResponse> {
    return this.registerIfCreated(
      await this.client.createBookFromBody(body, contentType),
    );
  }

  // Arranges a book for a test and fails if it cannot be created.
  async createValidBook(overrides: Partial<BookInput> = {}): Promise<Book> {
    const response = await this.createBook(createBookInput(overrides));
    if (response.status() !== 201) {
      throw new Error(
        `Creating a book returned ${response.status()}: ${await response.text()}`,
      );
    }
    return bookSchema.parse(await response.json());
  }

  // For a book whose ID is not known, such as one added through the UI. Call
  // it before the book is submitted. The title must be unique to this test,
  // because every book with exactly this title is deleted.
  deleteByTitleAfterTest(title: string): void {
    this.cleanup.register(`delete book titled "${title}"`, async () => {
      const response = await this.client.listBooks();
      if (response.status() !== 200) {
        throw new Error(`GET returned ${response.status()}`);
      }
      // Lenient, so that unrelated books in a shared store cannot break this.
      const books = z
        .array(z.object({ id: bookIdSchema, title: z.unknown() }))
        .parse(await response.json());
      for (const book of books) {
        if (book.title === title) await this.deleteAndConfirm(book.id);
      }
    });
  }

  // Never throws for an unexpected response; judging it is left to the test.
  private async registerIfCreated(response: APIResponse): Promise<APIResponse> {
    if (response.ok()) {
      // Only the ID is needed, so a book with other defects is still deleted.
      const body: unknown = await response.json().catch(() => undefined);
      const created = z.object({ id: bookIdSchema }).safeParse(body);
      if (created.success) {
        const { id } = created.data;
        this.cleanup.register(`delete book ${id}`, () =>
          this.deleteAndConfirm(id),
        );
      }
    }
    return response;
  }

  // A book that the test already deleted counts as cleaned up.
  private async deleteAndConfirm(bookId: number): Promise<void> {
    const deletion = await this.client.deleteBook(bookId);
    if (![204, 404].includes(deletion.status())) {
      throw new Error(`DELETE returned ${deletion.status()}`);
    }
    const check = await this.client.getBook(bookId);
    if (check.status() !== 404) {
      throw new Error(`book still exists: GET returned ${check.status()}`);
    }
  }
}
