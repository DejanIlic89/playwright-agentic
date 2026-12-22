# Demo application

A small local application that serves as a system under test. It has no
dependencies and does not use any code from `src/` or `tests/`.

| Path      | Content                                            |
| --------- | -------------------------------------------------- |
| `/`       | Post viewer. It reads a post from JSONPlaceholder. |
| `/books/` | Books page: list, add, edit, and delete books.     |

Start it with `pnpm run demo:start` (port 4173). `PORT` selects another port,
and `PORT=0` a free one. It listens on `127.0.0.1` only.

Books are kept in memory and are lost when the server stops. There is no
authentication and no reset endpoint.

## Books API

A book is `{ "id": 1, "title": "Dune", "author": "Frank Herbert", "price": 9.99 }`.

| Request                  | Success                       | Errors             |
| ------------------------ | ----------------------------- | ------------------ |
| `GET /api/books`         | 200 and an array of books     |                    |
| `POST /api/books`        | 201, the book, and `Location` | 400, 413, 415      |
| `GET /api/books/{id}`    | 200 and the book              | 404                |
| `PUT /api/books/{id}`    | 200 and the replaced book     | 400, 404, 413, 415 |
| `DELETE /api/books/{id}` | 204 without a body            | 404                |

- `POST` and `PUT` take `title`, `author`, and `price` as
  `application/json`. `PUT` replaces the whole book.
- `title` and `author`: required strings, not blank, at most 200 characters.
- `price`: a number from 0.01 to 1000000000 with at most two decimals.
- Unknown fields, including `id`, are ignored.
- A body larger than 10 000 bytes returns 413.
- Any other method on these paths returns 405 with an `Allow` header.
- An `id` that is not a positive integer returns a plain 404.
- API errors are JSON: `{ "error": "title is required" }`.
