---
name: add-api-test
description: Collect API evidence and documentation excerpts, delegate implementation and validation to the test-writer subagent, and relay its report.
argument-hint: '<HTTP method, endpoint, scenario, and expected results>'
disable-model-invocation: true
---

# Add an API test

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
5. If expected behavior is missing or ambiguous, clarify it with the
   user before delegating.
6. Consult the official API documentation when needed and record the
   relevant excerpts. The test-writer has no dedicated web-fetch or
   browser tools, so supply the excerpts it needs.

### Delegate

1. Delegate the implementation to the test-writer subagent. Provide:
   - The scenario scope and the skill to apply (this skill).
   - The acceptance criteria or expected results supplied by the user,
     verbatim. If the user supplied none, say so.
   - The relevant file paths: plan entries, tests, API clients,
     fixtures, and schemas.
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
     official documentation, observed response, command output, or
     test run. Do not discard results already available in the session.
2. Do not pass conclusions from earlier reviews as facts. Present them,
   if needed, as unverified claims.
3. If the test-writer requests missing evidence or clarification,
   obtain only the missing items and delegate again with them. If they
   cannot be obtained, report that to the user and the test-writer
   instead of repeating the request.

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
5. Inspect existing API tests, clients, the custom fixtures, and schemas.
   For Books scenarios, the contract is in `demo/README.md`.
6. Check for existing coverage to avoid duplicate tests.

### Requirements

1. Identify the HTTP method, endpoint, request data, and expected response
   (status, body, and relevant headers).
2. If expected behavior is missing or ambiguous, ask the parent before
   coding.
3. Use the official API documentation supplied by the parent. If it is
   needed and was not supplied, request it.
   Observed responses alone do not establish requirements.
4. Separate documented behavior from observed behavior.
5. Use the evidence the parent supplied. Request only specific missing
   items, and do not request again evidence already supplied or
   explicitly reported as unavailable. If the remaining evidence is
   insufficient, report the specific blocker instead of inventing
   requirements or repeating the request.
6. Cover every supplied expected result. Do not invent requirements.

### Implementation

1. Follow the existing project conventions.
2. Reuse or extend API clients and the custom fixtures (`api.fixture.ts`
   for JSONPlaceholder, `books.fixture.ts` for Books). Client paths are
   relative to the base URL, without a leading slash.
3. Reuse or extend Zod schemas for response validation where applicable.
4. Keep business assertions in tests, not in clients.
5. Add one scenario per spec file and parameterize equivalent cases.
6. Keep tests independent. JSONPlaceholder simulates writes, so do not
   assume created, updated, or deleted data persists between requests.
   Books data does persist: create it through `booksWorkflow`, including in
   negative tests (`createBook`, `createBookFromBody`), use unique titles,
   and do not assert total counts.
7. Keep changes limited to the requested scenario.

### Validation

1. Run pnpm run format:check.
2. Run pnpm run typecheck.
3. Run the new or changed test with --project=api.
4. Run pnpm run test:api.
5. Investigate failures using the error output and response details.
6. Distinguish API behavior, test defects, and environment issues.
7. Do not weaken assertions or skip tests to make the suite pass.
8. Review the complete diff, including new files.

### Completion

Report:

- Files changed and the behavior covered.
- Commands executed and their actual results.
- Remaining failures, limitations, or unverified assumptions.

Do not commit, push, open a pull request, or merge.
