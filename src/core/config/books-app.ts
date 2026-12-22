export type BooksAppUrls = {
  readonly uiBaseUrl: string;
  readonly apiBaseUrl: string;
};

// Both URLs select an external Books app; neither selects the managed demo app.
export function selectExternalBooksApp(
  uiBaseUrl: string | undefined,
  apiBaseUrl: string | undefined,
): BooksAppUrls | undefined {
  if (uiBaseUrl !== undefined && apiBaseUrl !== undefined) {
    return Object.freeze({ uiBaseUrl, apiBaseUrl });
  }
  if (uiBaseUrl !== undefined || apiBaseUrl !== undefined) {
    throw new Error(
      'BOOKS_UI_BASE_URL and BOOKS_API_BASE_URL must be set together',
    );
  }
  return undefined;
}
