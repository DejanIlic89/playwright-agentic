# Playwright Agentic

[![Playwright Tests](https://github.com/DejanIlic89/playwright-agentic/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/DejanIlic89/playwright-agentic/actions/workflows/playwright.yml)

**UI, API, and mocked UI testing with Playwright and TypeScript, supported by Claude Code workflows for planning, implementation, and review.**

A reference project for learning and demonstrating maintainable test automation and evidence-based AI-assisted development.

Tests run as standard Playwright specs. Claude Code and an LLM API key are not required to execute the test suites.

[Quick start](#quick-start) · [Test commands](#test-commands) · [Agentic workflow](#agentic-workflow) · [Documentation](#documentation)

## What this project demonstrates

- **UI testing:** form validation, checkbox interactions, and Web Tables scenarios using page objects and custom fixtures.
- **API testing:** post retrieval, filtering, creation, updates, and deletion using reusable API clients and Zod response schemas.
- **Controlled UI mocking:** successful responses, HTTP errors, loading states, and recovery after an HTTP error.
- **Agent-assisted development:** separate planning, implementation, and review roles with reusable project skills.
- **Quality checks:** TypeScript checking, Prettier formatting, and GitHub Actions execution with failure artifacts.

## Test projects

| Project     | Location                               | Target                                                  | Purpose                                                                             |
| ----------- | -------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `e2e`       | [`tests/e2e/`](tests/e2e/)             | [DemoQA](https://demoqa.com)                            | Browser tests against the public practice application.                              |
| `api`       | [`tests/api/`](tests/api/)             | [JSONPlaceholder](https://jsonplaceholder.typicode.com) | HTTP response validation and API scenarios. The Books tests use the local demo app. |
| `mocking`   | [`tests/mocking/`](tests/mocking/)     | Local demo app                                          | Browser tests of the local demo with controlled API responses.                      |
| `hybrid`    | [`tests/hybrid/`](tests/hybrid/)       | Books demo app                                          | Flows that write through the Books UI or API and check through the other.           |
| `framework` | [`tests/framework/`](tests/framework/) | Local processes                                         | Tests of the framework itself, such as base URL handling.                           |

Browser tests use **Chromium only**. The `api` and `framework` projects do not launch a browser.

Only tests that use the local demo app start it: each worker gets its own server process on a free port, and stops it afterwards. No port has to be available, and `api` and `e2e` runs start no server.

## Quick start

### Prerequisites

- **Node.js 24**. [`.nvmrc`](.nvmrc) pins the exact version used locally and in GitHub Actions; [`package.json`](package.json) declares the supported range.
- **pnpm**, using the version pinned in [`package.json`](package.json).
- Network access to install dependencies and Chromium.
- Access to the public target applications when running `e2e` and `api` tests.

### Install and run

```powershell
git clone https://github.com/DejanIlic89/playwright-agentic.git
cd playwright-agentic

# nvm (Linux/macOS) reads .nvmrc; with nvm-windows, pass the version from .nvmrc:
nvm install 24.24.0
nvm use 24.24.0

pnpm install --frozen-lockfile
pnpm exec playwright install chromium

pnpm test
```

On Linux hosts that also need browser system dependencies, use:

```sh
pnpm exec playwright install --with-deps chromium
```

Tests start and stop their own demo servers. The `api` project starts one only for the Books tests.

## Test commands

| Command                    | Purpose                                             |
| -------------------------- | --------------------------------------------------- |
| `pnpm test`                | Run all configured projects.                        |
| `pnpm run test:e2e`        | Run the DemoQA browser suite.                       |
| `pnpm run test:e2e:headed` | Run the DemoQA suite with the browser visible.      |
| `pnpm run test:api`        | Run the JSONPlaceholder and Books API tests.        |
| `pnpm run test:mocking`    | Run the local mocked UI suite.                      |
| `pnpm run test:hybrid`     | Run the Books UI and API flows.                     |
| `pnpm run test:framework`  | Run the framework's own tests.                      |
| `pnpm run typecheck`       | Check TypeScript without emitting build output.     |
| `pnpm run format:check`    | Check formatting without changing files.            |
| `pnpm run format`          | Apply the repository's Prettier configuration.      |
| `pnpm run report`          | Open the existing Playwright HTML report.           |
| `pnpm run demo:start`      | Start the demo on port 4173 for manual exploration. |

### Run a single spec

```powershell
pnpm exec playwright test tests/mocking/posts/displays-mocked-post-title.spec.ts --project=mocking
```

### List tests without executing them

```powershell
pnpm exec playwright test --list
```

## Environment configuration

Base URLs are loaded and validated by [`src/core/config/env.ts`](src/core/config/env.ts).

| Variable             | Used by       | Default                                |
| -------------------- | ------------- | -------------------------------------- |
| `UI_BASE_URL`        | `e2e` project | `https://demoqa.com`                   |
| `API_BASE_URL`       | `api` project | `https://jsonplaceholder.typicode.com` |
| `BOOKS_UI_BASE_URL`  | Books app UI  | Not set: managed demo app              |
| `BOOKS_API_BASE_URL` | Books app API | Not set: managed demo app              |

Defaults apply only when a variable is **undefined**.

A base URL may include a path prefix, for example `https://example.test/api/v1`. A trailing slash is added when missing, and tests use paths relative to it (`posts/1`, not `/posts/1`).

Configuration loading fails before tests start for an empty value, a protocol other than HTTP or HTTPS, or an ambiguous URL: whitespace, backslashes, credentials, a query or fragment, repeated slashes in the path, or `.` and `..` segments. Both variables are validated when the shared configuration loads.

### Optional local overrides

Create a `.env` file in the repository root:

```powershell
Copy-Item .env.example .env
```

Then edit its values.

- Existing process environment variables take precedence over `.env`.
- The file is read as UTF-8.
- A missing `.env` is allowed; other file-read errors are reported.
- Local `.env` files are ignored by Git.
- [`.env.example`](.env.example) remains tracked.

GitHub Actions can supply these variables directly through workflow or job `env` settings. No `.env` file is required in CI.

The mocking project takes its base URL from the [`demoServer` fixture](src/fixtures/demo.fixture.ts). Setting `PORT` changes the port used by `demo:start`.

## Local mocking demo

The [Post viewer](demo/posts/index.html) has a **Load post** button that requests:

```text
https://jsonplaceholder.typicode.com/posts/1
```

Mocking specs register interception before navigation and control the response with `page.route()`.

The implemented scenarios cover:

- Rendering a title from a controlled HTTP 200 response.
- Displaying an error for HTTP 500 without rendering the response title.
- Showing a loading status and disabling the button while a response is held pending.
- Clearing the previous error and displaying the title after a successful retry on the same page.

These tests check **UI behavior under controlled responses**. The `api` project separately exercises the real API.

Planned scenarios and known assertion gaps are recorded in the [test plan](docs/test-plans/post-viewer.md) and [coverage overview](docs/coverage.md).

## Books demo app

The same server also provides a [Books page](demo/books/index.html) at `/books/` with a REST API under `/api/books`. It keeps data in memory and has its own [API contract](demo/README.md). Its API tests are in [`tests/api/books/`](tests/api/books/) and run as part of the `api` project. Flows across the page and the API are in [`tests/hybrid/`](tests/hybrid/) and have their own [test plan](docs/test-plans/books.md).

By default each worker that needs the Books app starts its own demo server. To test an app that is already running and implements the [same contract](demo/README.md), set both variables. Setting only one is an error.

```env
BOOKS_UI_BASE_URL=http://127.0.0.1:4173
BOOKS_API_BASE_URL=http://127.0.0.1:4173/api
```

The API paths are resolved against `BOOKS_API_BASE_URL` (`books`, `books/{id}`). An external store is shared by all workers and runs, so tests use unique titles, assert no total counts, and delete only the books they created. A book added through the page has no known ID, so it is deleted by exact match on the unique title of its test. Every test that creates a book registers it for cleanup, which deletes it and confirms that it is gone. A cleanup failure fails the test.

**Limitation in external mode:** cleanup runs inside the test worker. If the worker or run is terminated by force (killed process, crash, cancelled or timed-out CI job), cleanup does not run and the books created so far stay in the external app. A create request whose response never arrives cannot be cleaned up either. There is no sweeper for leftover books; remove them manually. With the managed demo app the data is lost together with its server.

## Agentic workflow

The optional AI-assisted development workflow runs through **Claude Code**.

Project conventions live in [`CLAUDE.md`](CLAUDE.md). Repeatable procedures live in [`.claude/skills/`](.claude/skills/).

### Agents

| Agent                                              | Responsibility                                                                   | Tool access                                     |
| -------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------- |
| [`test-planner`](.claude/agents/test-planner.md)   | Analyze requirements, identify existing coverage, and propose focused scenarios. | `Read`, `Grep`, `Glob`                          |
| [`test-writer`](.claude/agents/test-writer.md)     | Implement an explicitly requested scenario and report actual validation results. | `Read`, `Grep`, `Glob`, `Write`, `Edit`, `Bash` |
| [`test-reviewer`](.claude/agents/test-reviewer.md) | Review supplied changes for concrete correctness and reliability issues.         | `Read`, `Grep`, `Glob`                          |

The parent session collects scope and evidence, delegates to the relevant agent, and relays its report.

Workers apply their skill's worker instructions without delegating again. Browser observations, source-code evidence, and execution results are labeled separately.

### Skills

Type these commands directly in Claude Code:

| Skill                                                     | Purpose                                                                                                                     |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [`/plan-tests`](.claude/skills/plan-tests/SKILL.md)       | Assess existing coverage and propose scenarios from requirements or a saved plan.                                           |
| [`/add-ui-test`](.claude/skills/add-ui-test/SKILL.md)     | Collect evidence and delegate an `e2e`, `mocking`, or `hybrid` scenario to `test-writer`.                                   |
| [`/add-api-test`](.claude/skills/add-api-test/SKILL.md)   | Collect API requirements and evidence, then delegate implementation to `test-writer`.                                       |
| [`/review-tests`](.claude/skills/review-tests/SKILL.md)   | Request a separate, read-only review through `test-reviewer`.                                                               |
| [`/diagnose-test`](.claude/skills/diagnose-test/SKILL.md) | Investigate an `e2e`, `api`, `mocking`, or `hybrid` failure using available evidence and targeted reproduction when needed. |

Planning does not authorize implementation. Review is a separate, explicitly requested operation.

### Example workflow

Assess an existing scenario:

```text
/plan-tests Assess coverage for TC-005 in docs/test-plans/post-viewer.md.
```

Explicitly request implementation of the planned network-failure scenario:

```text
/add-ui-test Implement TC-003 from docs/test-plans/post-viewer.md in the mocking project.
```

Request review of the resulting changes:

```text
/review-tests Review the working-tree changes, including untracked files.
```

### Browser evidence and execution boundaries

Playwright MCP is used by the parent when browser evidence is required. It is not a dependency of test execution.

Local mocking work can use the existing demo sources and neighboring specs when they provide sufficient evidence.

Agent instructions prohibit unauthorized Git/GitHub actions. For `test-writer`, these are **instruction-level rules**: its Bash access is not a technical sandbox.

Review diffs and reported evidence before committing changes.

## Repository structure

| Path                                       | Contents                                                        |
| ------------------------------------------ | --------------------------------------------------------------- |
| [`tests/`](tests/)                         | Separate `e2e`, `api`, `mocking`, `hybrid`, `framework` suites. |
| [`src/core/config/`](src/core/config/)     | Validated environment configuration.                            |
| [`src/api/clients/`](src/api/clients/)     | Reusable API clients.                                           |
| [`src/api/schemas/`](src/api/schemas/)     | Zod response schemas.                                           |
| [`src/ui/pages/`](src/ui/pages/)           | UI page objects with locator getters.                           |
| [`src/ui/models/`](src/ui/models/)         | UI data types.                                                  |
| [`src/fixtures/`](src/fixtures/)           | Custom UI and API fixtures.                                     |
| [`src/testdata/`](src/testdata/)           | Deterministic test-data factories.                              |
| [`demo/`](demo/)                           | Local demo app and Node HTTP server.                            |
| [`.claude/agents/`](.claude/agents/)       | Specialized Claude Code agents.                                 |
| [`.claude/skills/`](.claude/skills/)       | Reusable development workflows.                                 |
| [`docs/`](docs/)                           | Test plans, scenario coverage, and bug investigations.          |
| [`.github/workflows/`](.github/workflows/) | GitHub Actions configuration.                                   |

## Test design conventions

- Write test titles, code, and comments in English.
- Keep one scenario per spec file.
- Parameterize equivalent cases where appropriate.
- Keep business assertions in tests.
- Reuse page objects, API clients, fixtures, factories, and schemas.
- Prefer role and label locators when accessible names are available.
- Use Playwright locator actions and auto-retrying assertions.
- Keep tests independent and safe to run in parallel.
- Preserve assertions when a test exposes an application defect.

UI and API tests use custom fixtures. Standalone mocking specs may use Playwright's built-in fixtures and inline locators.

See [`CLAUDE.md`](CLAUDE.md) for the complete project conventions.

## Reports and CI

### Local reports

Test runs produce:

- `playwright-report/`: the HTML report.
- `test-results/`: failure artifacts, including screenshots and retained traces when produced.

Open the HTML report:

```powershell
pnpm run report
```

Open a saved trace:

```powershell
pnpm exec playwright show-trace path/to/trace.zip
```

The current configuration retains traces and screenshots for failures.

### GitHub Actions

The [Playwright workflow](.github/workflows/playwright.yml) runs on pull requests targeting `main`, pushes to `main`, and manual dispatch. A new push to a pull request cancels its older run.

| Job       | What it does                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| `quality` | Checks formatting and TypeScript types, once per run.                                                          |
| `plan`    | Lists the tests that every project shard must run and builds the job matrix. Shards without tests get no job.  |
| `test`    | One job per project and shard. A failing job does not stop the others.                                         |
| `report`  | Selects each shard's results, verifies them, merges one report, uploads it, and then applies the quality gate. |

Manual runs accept these inputs. Pull requests and pushes always use the defaults.

| Input      | Default | Meaning                                                  |
| ---------- | ------- | -------------------------------------------------------- |
| `projects` | all     | Comma-separated project names, for example `api,hybrid`. |
| `shards`   | `1`     | Native Playwright shards per project (1-8).              |
| `workers`  | `1`     | Workers per shard (1-16).                                |
| `retries`  | `2`     | Retries of a failed test within one job (0-5).           |

#### Retries and re-runs

- A **retry** is Playwright running a failed test again inside the same job. A test that passes only on retry is flaky and fails the run (`failOnFlakyTests`).
- A **re-run** is GitHub Actions running jobs again as a new attempt of the same workflow run, for example with **Re-run failed jobs**. For each shard the report uses only the latest attempt that started. If that attempt has no complete results, the shard is reported as missing; older results are never used in its place. This also holds for a job that stopped before uploading anything, which the report detects from GitHub's job list.

#### Artifacts

Names carry the attempt, and artifacts are kept for seven days.

- `playwright-report-<complete|incomplete>-attempt-<n>`: the merged HTML report, JSON results, and summary. Open the HTML report with `pnpm exec playwright show-report <path>/html`.
- `results-<project>-<shard>-attempt-<n>`: one shard's blob report, JSON results, traces, and screenshots, including those of earlier attempts.
- `started-...` and `plan-...`: bookkeeping for the report job.

The quality gate passes only when all test jobs succeeded and every planned test ran exactly once and passed. The scripts are described in [`scripts/ci/`](scripts/ci/README.md).

## Documentation

- [CI recovery verification](docs/ci-recovery-verification.md): how failed-job re-runs were verified, and known limitations.
- [Test baseline](docs/test-baseline.md): recorded suite results before the framework changes.
- [Post viewer test plan](docs/test-plans/post-viewer.md): scenario IDs, expected results, and requirement provenance.
- [Coverage overview](docs/coverage.md): scenario implementation status and known gaps.
- [Web Tables delete investigation](docs/bugs/webtables-delete-removes-unrelated-records.md): reproduction steps and evidence for unintended record removal.
- [Project conventions](CLAUDE.md): structure, reliability rules, and contribution workflow.

The coverage overview currently covers the Post viewer. It is not a repository-wide coverage inventory or a source-code coverage measurement.

An **Implemented** scenario means a test exists and its assertions were inspected. It does not mean a particular run passed. Use Playwright reports and CI results for execution evidence.

## Current scope and limitations

- Public DemoQA and JSONPlaceholder suites depend on external services and their availability.
- JSONPlaceholder simulates writes. Created, updated, or deleted data does not persist between requests.
- Browser coverage is Chromium only.
- Prettier and TypeScript checking are configured. ESLint is deferred; see [`CLAUDE.md`](CLAUDE.md).
- Agent workflows are evolving. An agent definition alone does not establish that every execution path has been exercised.
