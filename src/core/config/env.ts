import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { selectExternalBooksApp, type BooksAppUrls } from './books-app.js';
import { normalizeBaseUrl } from './base-url.js';

const envFilePath = fileURLToPath(new URL('../../../.env', import.meta.url));

// The .env file is optional. Existing process variables take precedence.
// Options are explicit so DOTENV_* environment variables cannot change them.
const { error: envFileError } = dotenv.config({
  path: envFilePath,
  override: false,
  encoding: 'utf8',
  quiet: true,
});

if (envFileError && envFileError.code !== 'ENOENT') {
  throw new Error(`Failed to load ${envFilePath}: ${envFileError.message}`);
}

const url = z.string().transform((value, context) => {
  try {
    return normalizeBaseUrl(value);
  } catch (error) {
    context.addIssue({
      code: 'custom',
      message: error instanceof Error ? error.message : String(error),
    });
    return z.NEVER;
  }
});

const envSchema = z.object({
  UI_BASE_URL: url.prefault('https://demoqa.com'),
  API_BASE_URL: url.prefault('https://jsonplaceholder.typicode.com'),
  BOOKS_UI_BASE_URL: url.optional(),
  BOOKS_API_BASE_URL: url.optional(),
});

const result = envSchema.safeParse({
  UI_BASE_URL: process.env.UI_BASE_URL,
  API_BASE_URL: process.env.API_BASE_URL,
  BOOKS_UI_BASE_URL: process.env.BOOKS_UI_BASE_URL,
  BOOKS_API_BASE_URL: process.env.BOOKS_API_BASE_URL,
});

if (!result.success) {
  throw new Error(
    `Invalid environment configuration:\n${z.prettifyError(result.error)}`,
  );
}

export type EnvConfig = {
  readonly uiBaseUrl: string;
  readonly apiBaseUrl: string;
  // Undefined means that tests start the local demo app themselves.
  readonly externalBooksApp: BooksAppUrls | undefined;
};

export const env: EnvConfig = Object.freeze({
  uiBaseUrl: result.data.UI_BASE_URL,
  apiBaseUrl: result.data.API_BASE_URL,
  externalBooksApp: selectExternalBooksApp(
    result.data.BOOKS_UI_BASE_URL,
    result.data.BOOKS_API_BASE_URL,
  ),
});
