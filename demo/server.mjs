import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { handleBooksApi } from './books/api.mjs';

const HOST = '127.0.0.1';
// PORT=0 lets the operating system choose a free port.
const PORT = Number(process.env.PORT ?? 4173);
const PAGES = new Map([
  ['/', new URL('./posts/index.html', import.meta.url)],
  ['/books/', new URL('./books/index.html', import.meta.url)],
]);

function sendText(response, status, text, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    ...headers,
  });
  response.end(text);
}

async function handle(request, response) {
  // The path is appended to the origin, so that a path such as // cannot be
  // read as a host name.
  const { pathname } = new URL(`http://${HOST}${request.url}`);

  if (await handleBooksApi(request, response, pathname)) return;

  const isRead = request.method === 'GET' || request.method === 'HEAD';
  if (isRead && pathname === '/books') {
    // The page uses relative URLs, which need the trailing slash.
    sendText(response, 308, 'Moved', { Location: 'books/' });
    return;
  }

  const page = isRead ? PAGES.get(pathname) : undefined;
  if (!page) {
    sendText(response, 404, 'Not found');
    return;
  }

  const html = await readFile(page);
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(request.method === 'HEAD' ? undefined : html);
}

const server = createServer((request, response) => {
  handle(request, response).catch((error) => {
    console.error(error);
    if (response.headersSent) response.destroy();
    else sendText(response, 500, 'Internal server error');
  });
});

// Printed only once the server accepts connections, so it signals readiness.
server.listen(PORT, HOST, () => {
  const { port } = server.address();
  console.log(`Demo server running at http://${HOST}:${port}/`);
});

// Opt-in, for a parent process that manages this server: exit when the parent
// closes stdin or dies, so that no orphaned server is left behind.
if (process.env.DEMO_EXIT_ON_STDIN_CLOSE === '1') {
  process.stdin.on('close', () => process.exit(0));
  process.stdin.resume();
}
