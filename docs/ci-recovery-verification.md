# CI recovery verification

Recorded 2026-12-22 for the sharded workflow merged in
[PR #41](https://github.com/DejanIlic89/playwright-agentic/pull/41). How the
pipeline works is described in [`scripts/ci/README.md`](../scripts/ci/README.md).

## Setup

- [Run 51163117193](https://github.com/DejanIlic89/playwright-agentic/actions/runs/51163117193),
  started manually with 2 shards, then **Re-run failed jobs** twice.
- A temporary branch (commit `a4edab2`, since deleted) added one intentional
  failure to shard 1 of `api`, `hybrid`, and `framework`, and published the
  report job's checks as run annotations. None of it reached `main`.
- 121 planned tests: the suite at the time plus the three probe tests.

## Results

|                            | Attempt 1        | Attempt 2                          | Attempt 3              |
| -------------------------- | ---------------- | ---------------------------------- | ---------------------- |
| Test jobs executed         | all 10           | `api` 1, `hybrid` 1, `framework` 1 | `api` 1, `framework` 1 |
| `api` 1                    | test failed      | failed before its start marker     | passed                 |
| `framework` 1              | test failed      | test run killed, no results        | passed                 |
| `hybrid` 1                 | test failed      | passed                             | not run again          |
| Tests in the merged report | 121, 3 failed    | 70                                 | 121, all passed        |
| Report                     | complete, failed | incomplete                         | complete, passed       |
| Quality gate               | failed           | failed                             | passed                 |

Attempt used for each shard:

| Attempt | `api` 1      | `hybrid` 1 | `framework` 1     | Other 7 shards |
| ------- | ------------ | ---------- | ----------------- | -------------- |
| 1       | 1            | 1          | 1                 | 1              |
| 2       | none (stale) | 2          | none (no results) | 1              |
| 3       | 3            | 2          | 3                 | 1              |

In attempt 2, neither `api` 1 nor `framework` 1 reused attempt 1 results. The 51
tests missing from that report are exactly theirs.

The downloaded report of attempt 3 was inspected directly. Its JSON and HTML
each held the 121 planned tests exactly once, with no failed, flaky, or skipped
test, and the three expected attachments from the correct attempts (`api` 3,
`framework` 3, `hybrid` 2). Attempts 1 and 2 were checked through the published
annotations, not by opening their archives.

The first run on `main` after the merge (run 84, commit `8f67df6`, 1 shard)
passed all jobs and uploaded `playwright-report-complete-attempt-1`.

## Known limitations

- Only **Re-run failed jobs** was tested, not **Re-run all jobs** or re-running
  a single job. After re-running a single job, other failed shards may be
  reported as incomplete although their results are current. This is inferred
  from the rules and has not been observed.
- Artifacts are kept for seven days. A re-run after that is expected to report
  the expired shards as missing (not tested).
- The report depends on the GitHub job list, and matches jobs by name. If the
  call returns no matching job, the report cannot be complete.
- CI runs the Books tests against the managed demo app only. External mode was
  verified locally, and only against the demo app.
- Evidence linked above expires with the run's artifacts and logs.
