# Project overview

Playwright and TypeScript framework for UI and API testing.
Use pnpm for package management.

## Applications

- UI: https://demoqa.com
- API: https://jsonplaceholder.typicode.com
- JSONPlaceholder simulates writes; created data does not persist.
- Books app: the local demo app by default, or an external app selected by
  BOOKS_UI_BASE_URL and BOOKS_API_BASE_URL (set both or neither).

## Structure

- tests/e2e/: UI tests.
- tests/api/: API tests.
- tests/mocking/: UI tests against the local demo app (demo/) with mocked
  API responses, run by the mocking project.
- tests/hybrid/: flows across the Books UI and API, run by the hybrid
  project.
- tests/framework/: tests of the framework itself, run by the framework
  project without a browser or external application.
- scripts/ci/: shard planning and report verification for GitHub Actions
  (see scripts/ci/README.md); run by Node directly, so relative imports
  end in .ts.
- demo/: local demo app (Post viewer and Books app with a REST API;
  contract in demo/README.md). Tests get their own server on a free port from
  the demoServer fixture; pnpm run demo:start serves port 4173 for manual
  use. The framework starts it as a process and does not import it.
- src/core/config/: validated environment configuration (env.ts, base
  URLs) and base URL normalization (base-url.ts).
- src/core/cleanup/: CleanupRegistry for data created by a test.
- src/api/clients/: API clients.
- src/api/workflows/: multi-step API actions, such as creating a book and
  registering its deletion.
- src/api/schemas/: Zod response schemas.
- src/ui/pages/: page objects.
- src/ui/models/: UI data types.
- src/fixtures/: custom Playwright fixtures.
- src/testdata/: test data factories.
- Dependencies: core imports nothing from api or ui; api and ui do not
  import each other; fixtures compose them.

## Conventions

- Write code, test titles, and comments in English.
- Use one scenario per spec file.
- Parameterize cases that exercise the same scenario.
- Use the existing custom fixtures for UI and API tests.
- Exception: the small standalone demo tests in tests/mocking/ import test
  and expect from src/fixtures/demo.fixture.ts and may use built-in
  fixtures (for example, page) directly. The framework tests in
  tests/framework/ may use Playwright's test directly.
- Request and navigation paths are relative to the base URL, without a
  leading slash (posts/1, checkbox, ./), so that a path prefix is kept.
- Reuse existing page objects, API clients, and schemas.
- Define page object locators with getters.
- Keep business assertions in tests.
- Books tests use src/fixtures/books.fixture.ts and create books through
  booksWorkflow, so that each one is deleted. Cleanup deletes only what its
  own test created. Use unique titles and do not assert total counts.
- Hybrid tests use src/fixtures/books-ui.fixture.ts and mark business
  actions with test.step. Tag each with its test plan ID (TC-006). Before
  adding a book through the UI, call booksWorkflow.deleteByTitleAfterTest.
- Use only Chromium for UI tests.
- Keep the Playwright project names: e2e, api, mocking, hybrid, and
  framework.

## Test reliability

- Prefer role and label locators when accessible names are available.
- Use placeholders when fields do not have associated labels.
- Use stable CSS selectors when semantic locators are unavailable.
- Use locator actions and Playwright's auto-retrying assertions.
- Do not use fixed sleeps or networkidle as general readiness checks.
- Keep tests independent and safe to run in parallel.
- Never weaken assertions or skip tests just to make a run pass.

## Commands

- pnpm run format
- pnpm run format:check
- pnpm run typecheck
- pnpm run test:e2e
- pnpm run test:e2e:headed
- pnpm run test:api
- pnpm run test:mocking
- pnpm run test:hybrid
- pnpm run test:framework
- pnpm run report

## Working process

- Inspect relevant files before making changes.
- Follow existing patterns and keep changes focused.
- Run format:check, typecheck, and the affected tests after changes.
- Report what changed, what was verified, and any remaining failures.
- Never claim a check passed unless it was actually run.

## Git workflow

- Inspect git status before making changes.
- Make changes on a dedicated branch, never directly on main.
- Use feat/, fix/, or chore/ branch prefixes.
- Preserve unrelated uncommitted changes.
- Run format:check, type checking, and affected tests for code changes.
- Review the diff before committing.
- Push changes and open pull requests only when explicitly requested.
- Target main when opening pull requests.
- Never merge a pull request unless explicitly requested.

## Linting

- ESLint is deferred. typescript-eslint supports only TypeScript <6.1,
  and this project uses TypeScript 7, which has no JavaScript compiler API.
- Revisit when typescript-eslint supports TypeScript 7
  (typescript-eslint issue #10940).
