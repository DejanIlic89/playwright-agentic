---
name: add-ui-test
description: Collect evidence for a UI, mocked UI, or hybrid scenario, delegate implementation and validation to the test-writer subagent, and relay its report.
argument-hint: '<page URL and scenario with expected results>'
disable-model-invocation: true
---

# Add a UI test

This skill covers UI tests in `tests/e2e/` (against https://demoqa.com)
mocked UI tests in `tests/mocking/` (against the local demo app), and
hybrid tests in `tests/hybrid/` (the Books page and its API).

This skill has two parts:

- Part 1 is for the parent agent only. It prepares the branch, collects
  evidence, delegates implementation, and relays the result.
- Part 2 is for the test-writer subagent only. It defines the
  implementation checklist and validation rules.

If you are the test-writer subagent, skip Part 1. Do not delegate.
Apply Part 2 to the task the parent supplied.

## Task

$ARGUMENTS

## Part 1: Parent orchestration (parent agent only)

Do not implement the test yourself. Collect evidence, delegate, and
relay the result.

### Prepare

1. Read CLAUDE.md.
2. Check the current branch and git status.
3. If on main, ask for a dedicated branch before editing.
4. Identify the scenario: a direct request, acceptance criteria, a
   ticket description, or a saved test-plan reference (for example,
   a `TC-` ID in `docs/test-plans/`).
5. Identify the target project: e2e for `tests/e2e/`, mocking for
   `tests/mocking/`, hybrid for `tests/hybrid/`.
6. If expected behavior is missing or ambiguous, clarify it with the
   user before delegating.

### Evidence collection

The test-writer has no browser tools. Collect the evidence here, once,
and label each item with its source.

For e2e tests:

1. Use Playwright MCP to inspect the target page.
2. Exercise the requested scenario.
3. Record locators verified against the actual DOM and accessibility
   information.
4. Separate observed behavior from the user's expected behavior.
5. If MCP is unavailable, report it to the user and the test-writer
   instead of inventing locators.

For mocking tests:

1. Code-derived evidence comes from:
   - the demo app sources in `demo/` (markup, accessible names, roles,
     the request URL, and how the page reacts to responses),
   - the mocking project in `playwright.config.ts` and the demo server
     fixture in `src/fixtures/demo.fixture.ts`, and
   - the neighbouring specs in `tests/mocking/` (route interception and
     controlled-response patterns).
2. The test-writer reads these files directly. Pass their paths; do
   not restate their contents.
3. Runtime exploration is optional. Skip it when the demo code and
   neighbouring specs establish what the scenario needs. Explore only
   to supply a specific runtime observation, for example when an
   accessible name or a state transition is unclear from the code.
4. Controlled responses are defined by the test's route handlers.
   Never call the real API to establish mocked behavior.
5. When exploring at runtime:
   - Start a demo server as described in Demo server lifecycle.
   - Before navigating and before any click, register interception of
     the exact post request the demo fetches (the URL in
     `demo/posts/index.html`) and fulfil it, hold it pending, or abort
     it, as the state being explored requires.
   - If the available browser tools cannot intercept requests, limit
     exploration to the initial markup and accessible names. Do not
     trigger the request, and report the limitation instead of
     clicking through to the real API.
   - Record what was observed and under which controlled response.
6. Label each item as code-derived (with file references) or
   runtime-observed. Do not present code-derived evidence as observed
   behavior.
7. Separate the demo's current behavior from the user's expected
   behavior.

For hybrid tests:

1. Code-derived evidence comes from `demo/books/`, the contract in
   `demo/README.md`, `src/fixtures/books-ui.fixture.ts`, and the
   neighbouring specs in `tests/hybrid/`. The test-writer reads these
   files directly.
2. Do not intercept requests; these tests use the real Books API. Explore
   at runtime only if the code is insufficient, against a manual demo
   server as described in Demo server lifecycle.

### Demo server lifecycle

Start a manual demo server only when runtime exploration needs it.
Tests start their own servers on free ports, so a manual server does not
affect them, but it must not be left running.

1. Before starting, check whether port 4173 is in use. If a
   pre-existing server owns it, do not stop it. Start yours on another
   port by setting `PORT`, and use that port in the steps below.
2. Start the server in the background with `node demo/server.mjs`
   (the command behind `pnpm run demo:start`), so the tracked process is
   the Node server itself. On Windows, stopping a pnpm wrapper can
   leave the Node child running.
3. Record the process ID of the started process, and confirm it is the
   process listening on port 4173. On Windows, for example:
   `Start-Process node -ArgumentList 'demo/server.mjs' -PassThru` and
   `Get-NetTCPConnection -LocalPort 4173 -State Listen`.
4. When exploration ends, whether it succeeded or failed, stop only
   the recorded process (with its child processes, if any), for example
   `Stop-Process -Id <pid>` or `taskkill /PID <pid> /T /F`. Never stop
   processes by name or stop processes this task did not start.
5. Before delegating, confirm the process has exited and nothing is
   listening on port 4173. If the port is still held by the task's
   process, stop it. If it is held by another process, or cleanup
   cannot be confirmed, report it to the user and the test-writer.

### Delegate

1. Delegate the implementation to the test-writer subagent. Provide:
   - The scenario scope, the target project, and the skill to apply
     (this skill).
   - The acceptance criteria or expected results supplied by the user,
     verbatim. If the user supplied none, say so.
   - The relevant file paths: plan entries, tests, page objects,
     fixtures, demo sources, and configuration.
   - The repository state:
     - The branch and git status.
     - Complete relevant diffs, including deleted lines: the committed
       branch diff (git diff origin/main...HEAD), the staged diff
       (git diff --cached), and the unstaged diff (git diff), when
       each applies.
     - Relevant untracked file paths
       (git ls-files --others --exclude-standard) and their full
       contents.
     - If the comparison ref is unavailable, say so instead of
       silently choosing another base.
     - For a baseline task on existing files, list the file paths in
       scope and state that no diff applies.
   - All known evidence, each item labeled with its source, such as
     MCP observation, code-derived (with file references),
     user-supplied log, command output, or test run. Do not discard
     results already available in the session.
   - For mocking tests: whether runtime exploration was performed,
     any exploration limitations, and the demo server cleanup result.
2. Do not pass conclusions from earlier reviews as facts. Present them,
   if needed, as unverified claims.
3. If the test-writer requests missing evidence or clarification,
   obtain only the missing items from the repository, Playwright MCP,
   or the user, and delegate again with them. If they cannot be
   obtained, report that to the user and the test-writer instead of
   repeating the request.

### Relay

1. Return the test-writer's report, including commands run and their
   actual results.
2. Clearly distinguish the test-writer's report from anything you add.
3. If delegation fails or the test-writer returns no report, report
   the failure. Do not silently implement the test as the parent.
4. Review remains a separate, explicitly requested operation.

### Parent constraints

1. Do not commit, push, open a pull request, or merge unless explicitly
   requested.

## Part 2: Implementation instructions (test-writer only)

### Preparation

1. Read CLAUDE.md.
2. Treat the scope, acceptance criteria, and evidence supplied by the
   parent as the implementation task.
3. Confirm the branch is not main. If it is, stop and report it.
4. Preserve unrelated changes.
5. Inspect relevant tests, page objects, fixtures, and configuration.
   For mocking tests, also inspect the demo sources in `demo/` and the
   existing specs in `tests/mocking/`.
6. Check for existing coverage to avoid duplicate tests.

### Evidence

1. For e2e tests, base locators on the browser evidence supplied by
   the parent.
2. For mocking tests, derive code-based evidence directly from the
   demo sources, the demo fixture, and the neighbouring specs, and
   use any runtime observations the parent supplied. Request runtime
   observations only when the code is insufficient.
3. Separate observed behavior from the user's expected behavior, and
   code-derived evidence from runtime-observed behavior.
4. Use the evidence the parent supplied. Request only specific missing
   items, and do not request again evidence already supplied or
   explicitly reported as unavailable. If the remaining evidence is
   insufficient, report the specific blocker instead of inventing
   locators or requirements or repeating the request.
5. If expected behavior is missing or ambiguous, ask the parent before
   coding.
6. Cover every supplied expected result. Do not invent requirements.

### Implementation

1. Follow the existing project conventions. For `tests/hybrid/`, reuse
   `books-ui.fixture.ts`, `BooksPage`, and `booksWorkflow`, follow the
   Books conventions in CLAUDE.md, and do not intercept requests.
2. For `tests/e2e/`: reuse or extend page objects and the custom UI
   fixture, and use getters for locators. Navigate with paths relative to
   the base URL, without a leading slash.
3. For `tests/mocking/`: follow the existing standalone demo specs, and
   import `test` and `expect` from `src/fixtures/demo.fixture`.
   Built-in fixtures (for example, `page`) and inline locators are
   allowed, as CLAUDE.md permits. Do not add page objects, custom
   fixtures, or getter extraction unless the scenario needs them.
   Control API responses with route interception, as the existing
   specs do, and do not depend on the real API.
4. Keep business assertions in tests.
5. Add one scenario per spec file.
6. Keep changes limited to the requested scenario.
7. Do not weaken assertions, skip failures, or change application state
   through JavaScript to make a test pass.

### Validation

Use the project of the test: e2e for `tests/e2e/`, mocking for
`tests/mocking/`, hybrid for `tests/hybrid/`.

1. Run pnpm run format:check.
2. Run pnpm run typecheck.
3. Run the new or changed test with --project=<project>.
4. Run the full project suite (pnpm run test:e2e, test:mocking, or test:hybrid).
5. Investigate failures using the error output and available traces.
6. Distinguish application defects, test defects, and environment issues.
7. Review the complete diff, including new files.

### Completion

Report:

- Files changed and the behavior covered.
- The evidence relied on, labeled as supplied by the parent
  (code-derived or runtime-observed) or observed in test runs.
- Commands executed and their actual results.
- Remaining failures, limitations, or unverified assumptions.

Do not commit, push, open a pull request, or merge.
