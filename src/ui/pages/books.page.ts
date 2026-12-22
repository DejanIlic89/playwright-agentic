import type { Locator, Page } from '@playwright/test';
import type { BookFormData } from '../models/book-form-data.js';

export class BooksPage {
  constructor(private readonly page: Page) {}

  get titleInput() {
    return this.page.getByLabel('Title', { exact: true });
  }

  get authorInput() {
    return this.page.getByLabel('Author', { exact: true });
  }

  get priceInput() {
    return this.page.getByLabel('Price', { exact: true });
  }

  get addButton() {
    return this.page.getByRole('button', { name: 'Add book', exact: true });
  }

  get saveButton() {
    return this.page.getByRole('button', {
      name: 'Save changes',
      exact: true,
    });
  }

  get status() {
    return this.page.getByRole('status');
  }

  get table() {
    return this.page.getByRole('table', { name: 'Books' });
  }

  async open(): Promise<void> {
    await this.page.goto('books/');
  }

  async fillForm(book: BookFormData): Promise<void> {
    await this.titleInput.fill(book.title);
    await this.authorInput.fill(book.author);
    await this.priceInput.fill(String(book.price));
  }

  rowByTitle(title: string): Locator {
    return this.table.getByRole('row').filter({
      has: this.page.getByRole('cell', { name: title, exact: true }),
    });
  }

  cellsOf(row: Locator): Locator {
    return row.getByRole('cell');
  }

  async startEdit(title: string): Promise<void> {
    await this.page
      .getByRole('button', { name: `Edit ${title}`, exact: true })
      .click();
  }
}
