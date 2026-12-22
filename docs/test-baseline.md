# Test baseline

Results of the existing suites before the framework evolution started. Later
changes are compared against this record. It is a snapshot of one run, not a
statement about stability.

## Conditions

| Item              | Value                                               |
| ----------------- | --------------------------------------------------- |
| Date              | 2026-12-22, 17:45 UTC                               |
| Commit            | `ae5ad94`                                           |
| Operating system  | Windows 10                                          |
| Node.js           | 22.22.1                                             |
| pnpm              | 12.18.0                                             |
| Playwright        | 1.65.0                                              |
| Workers / retries | 2 / 0                                               |
| Base URLs         | Defaults (no `.env` file, no environment overrides) |

## Results

Command per suite: `pnpm run test:<suite> --retries=0`, with additional
reporter and output options so that existing reports were not overwritten.

| Suite     | Tests | Passed | Failed | Flaky | Skipped | Duration |
| --------- | ----- | ------ | ------ | ----- | ------- | -------- |
| `api`     | 8     | 8      | 0      | 0     | 0       | 4.5 s    |
| `mocking` | 4     | 4      | 0      | 0     | 0       | 7.8 s    |
| `e2e`     | 12    | 12     | 0      | 0     | 0       | 35.3 s   |

`pnpm run format:check` and `pnpm run typecheck` passed on the same commit.

There were no failures, so nothing was rerun or classified.

## Observations

- The local demo server was started for the `api` and `e2e` runs, which do not
  use it.
- The latest push run on `main` at that time, run #67 for `ae5ad94`
  (2026-12-07), succeeded on its first run attempt. Its job logs were not
  inspected, and CI allowed two retries, so it does not show that every test
  passed on its first try.

Raw logs and HTML reports were kept outside the repository and are not
preserved.
