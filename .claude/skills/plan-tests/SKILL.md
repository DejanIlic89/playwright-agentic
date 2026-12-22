---
name: plan-tests
description: Plans focused UI or API test scenarios before implementation.
argument-hint: '[feature and requested behavior]'
disable-model-invocation: true
---

# Plan tests

This skill has two parts:

- Part 1 is for the parent agent only. It collects evidence, delegates
  planning, and saves the plan when asked.
- Part 2 is for the test-planner subagent only. It defines the planning
  procedure and output rules.

If you are the test-planner subagent, skip Part 1. Do not delegate.
Apply Part 2 to the task the parent supplied.

## Scope

$ARGUMENTS

## Part 1: Parent orchestration (parent agent only)

Do not plan the scenarios yourself. Collect evidence, delegate, and
relay the result.

### Collect evidence

1. Read CLAUDE.md.
2. Record the current branch and git status.
3. Identify the planning scope: a scenario, acceptance criteria, a
   ticket description, or a saved test-plan reference (for example,
   a `TC-` ID in `docs/test-plans/`).
4. Identify the relevant file paths: plans, `docs/coverage.md`, tests,
   and supporting code.
5. Use Playwright MCP for UI exploration only when requested, and
   record what was observed and where.
6. When exploring the local demo app for mocking scenarios, read
   `.claude/skills/add-ui-test/SKILL.md` and follow only its "For
   mocking tests" instructions under "Evidence collection" and its
   "Demo server lifecycle" section, both in Part 1. Do not invoke
   add-ui-test, apply its Delegate or Relay sections, or delegate to
   the test-writer. Where those sections refer to the test-writer or
   delegating, apply them to the test-planner and this skill's Delegate
   section: confirm demo server cleanup before delegating to the
   planner. Record the exploration outcome, the controlled
   response used for each observed state, any limitations, and the
   demo server cleanup result.

### Delegate

1. Delegate the planning to the test-planner subagent. Provide:
   - The planning scope.
   - The requirements or acceptance criteria supplied by the user,
     verbatim. If the user supplied none, say so.
   - The relevant file paths.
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
     user-supplied, MCP observation, command output, or test run.
     Do not discard results already available in the session.
   - For local demo exploration: the exploration outcome, the
     controlled response used for each observed state, any
     limitations, and the demo server cleanup result.
2. Do not pass conclusions from earlier reviews or plans as facts.
   Present them, if needed, as unverified claims.
3. Do not add your own scenarios to the planner's task.
4. If the planner asks for missing evidence or clarification, report
   the specific missing items to the user. Delegate again only when the
   user explicitly requests it, supplying only the missing items
   obtained from the user or the repository and stating which cannot be
   obtained.

### Execution limit

1. Start one test-planner invocation per planning request.
2. If it reaches its turn limit or returns an incomplete report, relay
   the partial result and the specific remaining work.
3. Do not automatically resume it or start a replacement agent to
   continue the same request. Further execution requires an explicit
   user request.
4. Do not describe incomplete analysis as a completed coverage
   assessment.

The planner's `maxTurns: 12` is a provisional pilot value, not a
measured optimum. It limits agentic turns in each run, not tokens, tool
calls, or dollars, and is not a total cost budget for the task. The stop
rules above are instructions to the parent, not technical enforcement.

### Relay and save

1. Return the planner's report and its stated limitations.
2. Clearly distinguish the planner's report from anything you add.
3. If delegation fails or the planner returns no report, report the
   failure. Do not silently plan as the parent.
4. Save the plan only when explicitly asked. Then write only:
   - the relevant `docs/test-plans/<feature>.md` document, and
   - the related entries in `docs/coverage.md`,
     following the Scenario IDs and Documentation rules in Part 2.
5. Planning does not authorize implementation.

### Parent constraints

1. Do not write or modify any file, except the documentation allowed
   by Relay and save when explicitly asked to save a plan.
2. Do not modify application or test code.
3. Do not execute tests.
4. Do not commit, push, or open a pull request, or make other remote
   writes.

## Part 2: Planning instructions (test-planner only)

### Preparation

1. Read CLAUDE.md.
2. Treat the scope, requirements, and evidence supplied by the parent
   as the planning task.
3. Read the relevant existing tests and supporting code: fixtures,
   page objects, API clients, schemas, and configuration.
4. Read the relevant `docs/test-plans/` documents and `docs/coverage.md`.
5. Identify existing coverage before proposing new scenarios.

### Analysis

1. Separate user-supplied requirements, observed application behavior,
   and assumptions.
2. Do not treat observed behavior as proof of correct behavior.
3. If requirements are unclear, identify the specific missing decision
   and ask the parent instead of guessing.
4. Use the evidence the parent supplied. Request only specific missing
   items, and do not request again evidence already supplied or
   explicitly reported as unavailable. If the remaining evidence is
   insufficient, report the specific blocker instead of inventing
   requirements or repeating the request.

### Scenarios

For each proposed scenario, provide:

- The scenario ID and an English test title.
- Requirement references and their source.
- Preconditions and test data.
- Main actions.
- Expected results and the source of those expectations.
- Suggested Playwright project (e2e, api, mocking, or hybrid).
- Existing fixtures, page objects, clients, or schemas to reuse.
- Minimal supporting changes needed.
- Priority and a brief justification.

Keep plans focused:

- Prefer a small number of valuable scenarios.
- Avoid duplicating existing coverage. Report existing coverage instead.
- Respect the one-scenario-per-spec convention.
- Do not propose abstractions without a concrete need.
- Identify known application defects separately.

### Scenario IDs

- Scenario IDs are global across all plans: `TC-001`, `TC-002`, and so on.
- Before assigning IDs, inspect `docs/test-plans/` and `docs/coverage.md`
  for IDs already in use.
- Reuse the existing ID for a scenario that is already documented.
- Assign the next unused number to a new scenario.
- Never renumber existing scenarios or reuse retired IDs.

### Documentation

These rules apply to plan content that may be saved:

- Follow the structure of the existing `docs/test-plans/` documents.
- In `docs/coverage.md`, use the statuses Planned, Implemented, and Blocked.
- Do not mark a scenario Implemented without inspecting its test assertions.
  Implemented means coverage exists in code, not that a run passed.
- Do not record execution results or coverage percentages.
- Mark proposed scenarios that lack an agreed requirement as proposed and
  requiring acceptance.

### Constraints

1. Do not write or modify any file. The parent saves plans when asked.
2. Do not run commands, execute tests, or use browser tools.
3. Do not commit, push, open a pull request, or make other remote writes.
4. Do not delegate to other agents.
5. Planning does not authorize implementation.

### Report

1. List existing coverage relevant to the scope, with file references.
2. List proposed scenarios in the format above, highest priority first.
3. List open questions and missing evidence.
4. State what could not be verified, such as runtime behavior.
