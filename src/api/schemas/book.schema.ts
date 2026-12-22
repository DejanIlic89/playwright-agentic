import { z } from 'zod';

export const bookIdSchema = z.number().int().positive();

export const bookSchema = z.object({
  id: bookIdSchema,
  title: z.string(),
  author: z.string(),
  price: z.number().positive(),
});

export const booksSchema = z.array(bookSchema);

export const errorSchema = z.object({ error: z.string() });

export type Book = z.infer<typeof bookSchema>;
export type BookInput = Omit<Book, 'id'>;
