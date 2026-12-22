# Test plan: Books hybrid flows

## Feature

The Books page of the local demo app (`demo/books/`) and its REST API, whose
contract is in [`demo/README.md`](../../demo/README.md). These scenarios check
that data written through one interface is visible through the other. API
behavior on its own is covered in `tests/api/books/`.

Tests run in the `hybrid` project, against the managed demo app or an external
app. Expected results reflect the current behavior of the demo app.

## Scenarios

Each test uses a unique title and deletes the book it created.

### TC-006

A book created through the API is listed on the Books page.

1. Create a book through the API.
2. Open the Books page.

Expected: the row with that title shows the author and the price with two
decimals.

### TC-007

A book added on the Books page is returned by the API.

1. Open the Books page, fill the form, and click **Add book**.
2. List books through the API.

Expected: the page shows `Book added.`, and exactly one book with that title
has the entered values.

### TC-008

An edit made on the Books page is returned by the API.

1. Create a book through the API.
2. Open the Books page, edit every field, and click **Save changes**.
3. Read the book by ID through the API.

Expected: the page shows `Book updated.`, and the book has the new values
under the same ID.
