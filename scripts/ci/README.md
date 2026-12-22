# CI scripts

Used by [the Playwright workflow](../../.github/workflows/playwright.yml). Node
runs them directly, without a build step.

| File                | Purpose                                                                           |
| ------------------- | --------------------------------------------------------------------------------- |
| `plan.ts`           | Lists the tests of every project shard and writes `plan.json` and the job matrix. |
| `report.ts`         | Selects, verifies, and merges the shard results.                                  |
| `report-lib.ts`     | Pure logic used by both, covered by `tests/framework/report-*.spec.ts`.           |
| `playwright-cli.ts` | Runs the installed Playwright command line.                                       |

A test is identified by project, file, every `describe` title, and test title.

A new project must be added to the list in `plan.ts`, with whether it needs a
browser. Planning fails if a configured project is missing from the list.

## Artifacts read by the report

| Artifact                                | Content                                     |
| --------------------------------------- | ------------------------------------------- |
| `plan-attempt-<n>`                      | `plan.json`                                 |
| `started-<project>-<shard>-attempt-<n>` | Marks that an attempt began.                |
| `results-<project>-<shard>-attempt-<n>` | `blob.zip`, `results.json`, `test-results/` |

## Job metadata

A job can stop before it uploads even its start marker, and would then look as if
it never ran. The report therefore also lists the jobs of all attempts through
the GitHub API (`actions: read`):

- If a shard's latest job did not succeed and is newer than its results, the
  results are stale: they are left out and the report is incomplete.
- If that job did not succeed for the same attempt, the results are included and
  the report fails.
- If no job is listed for a shard, the report is incomplete. Jobs are matched by
  name, so `shardJobName` in `report-lib.ts` must match the workflow.

Re-run behavior on GitHub and the remaining limitations are recorded in
[`docs/ci-recovery-verification.md`](../../docs/ci-recovery-verification.md).

## Running locally

```powershell
node scripts/ci/plan.ts <temporary directory>
```

`report.ts <artifacts> <output> <jobs file>` expects one directory per artifact,
named as above, and one JSON job record per line: `name`, `run_attempt`,
`conclusion`.
