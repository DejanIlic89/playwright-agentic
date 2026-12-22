// Books REST API with an in-memory store. See demo/README.md for the contract.

const MAX_BODY_BYTES = 10_000;
const MAX_TEXT_LENGTH = 200;
const MAX_PRICE = 1_000_000_000;
// A positive number with at most two decimal places.
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

const books = new Map();
let nextId = 1;

function sendJson(response, status, body, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  response.end(JSON.stringify(body));
}

function sendMethodNotAllowed(response, allow) {
  sendJson(response, 405, { error: 'Method not allowed' }, { Allow: allow });
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  // An oversized body is still read to the end, so that the client can
  // receive the response, but it is not kept.
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= MAX_BODY_BYTES) chunks.push(chunk);
  }
  return size > MAX_BODY_BYTES ? null : Buffer.concat(chunks).toString('utf8');
}

function validate(input) {
  const errors = [];
  for (const field of ['title', 'author']) {
    const value = input[field];
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`${field} is required`);
    } else if (value.length > MAX_TEXT_LENGTH) {
      errors.push(`${field} must be at most ${MAX_TEXT_LENGTH} characters`);
    }
  }
  const { price } = input;
  if (
    typeof price !== 'number' ||
    price < 0.01 ||
    price > MAX_PRICE ||
    !PRICE_PATTERN.test(String(price))
  ) {
    errors.push(
      `price must be a number from 0.01 to ${MAX_PRICE} with at most 2 decimals`,
    );
  }
  return errors;
}

// Returns the book fields, or sends an error response and returns undefined.
async function readBookInput(request, response) {
  const type = (request.headers['content-type'] ?? '').split(';')[0].trim();
  if (type.toLowerCase() !== 'application/json') {
    sendJson(response, 415, { error: 'Content-Type must be application/json' });
    return;
  }

  const text = await readBody(request);
  if (text === null) {
    sendJson(response, 413, { error: 'Request body is too large' });
    return;
  }

  let input;
  try {
    input = JSON.parse(text);
  } catch {
    sendJson(response, 400, { error: 'Request body is not valid JSON' });
    return;
  }
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    sendJson(response, 400, { error: 'Request body must be a JSON object' });
    return;
  }

  const errors = validate(input);
  if (errors.length > 0) {
    sendJson(response, 400, { error: errors.join('; ') });
    return;
  }

  // Unknown fields, including a client-supplied id, are ignored.
  const { title, author, price } = input;
  return { title, author, price };
}

async function handleCollection(request, response) {
  if (request.method === 'GET') {
    sendJson(response, 200, [...books.values()]);
  } else if (request.method === 'POST') {
    const input = await readBookInput(request, response);
    if (!input) return;

    const book = { id: nextId++, ...input };
    books.set(book.id, book);
    // Relative to the request URL, so it stays correct under a path prefix.
    sendJson(response, 201, book, { Location: `books/${book.id}` });
  } else {
    sendMethodNotAllowed(response, 'GET, POST');
  }
}

async function handleItem(request, response, id) {
  if (!['GET', 'PUT', 'DELETE'].includes(request.method)) {
    sendMethodNotAllowed(response, 'GET, PUT, DELETE');
    return;
  }

  const notFound = () =>
    sendJson(response, 404, { error: 'Book was not found' });
  if (!books.has(id)) return notFound();

  if (request.method === 'GET') {
    sendJson(response, 200, books.get(id));
  } else if (request.method === 'DELETE') {
    books.delete(id);
    response.writeHead(204);
    response.end();
  } else {
    const input = await readBookInput(request, response);
    if (!input) return;
    // The book may have been deleted while the body was being read.
    if (!books.has(id)) return notFound();

    const book = { id, ...input };
    books.set(id, book);
    sendJson(response, 200, book);
  }
}

// Handles the request and returns true if the path belongs to the Books API.
export async function handleBooksApi(request, response, pathname) {
  if (pathname === '/api/books') {
    await handleCollection(request, response);
    return true;
  }
  const match = /^\/api\/books\/([1-9]\d*)$/.exec(pathname);
  if (match) {
    await handleItem(request, response, Number(match[1]));
    return true;
  }
  return false;
}
