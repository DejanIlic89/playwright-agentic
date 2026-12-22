// Writes the tests that every project shard must run, and the CI job matrix.
// Usage: node scripts/ci/plan.ts <output directory>
// Environment: PROJECTS (default: all), SHARDS (default: 1). WORKERS and
// RETRIES are only validated here, before any test job starts.
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { runPlaywright } from './playwright-cli.ts';
import {
  identityProblems,
  parseCount,
  parseProjects,
  reportedTests,
  type JsonReport,
  type Plan,
} from './report-lib.ts';

// Projects and whether they need a browser installed.
const projects = {
  api: false,
  e2e: true,
  hybrid: true,
  mocking: true,
  framework: false,
};

const outputDir = process.argv[2];
const selected = parseProjects(
  process.env.PROJECTS ?? '',
  Object.keys(projects),
);
const shards = parseCount('SHARDS', process.env.SHARDS || '1', 1, 8);
parseCount('WORKERS', process.env.WORKERS || '1', 1, 16);
parseCount('RETRIES', process.env.RETRIES || '2', 0, 5);
mkdirSync(outputDir, { recursive: true });

function list(name: string, args: string[]) {
  const file = join(outputDir, `${name}.json`);
  const { status } = runPlaywright(
    ['test', '--list', '--reporter=json', ...args],
    { PLAYWRIGHT_JSON_OUTPUT_FILE: file },
  );
  if (status !== 0) throw new Error(`Listing tests failed: ${name}`);
  const report: JsonReport = JSON.parse(readFileSync(file, 'utf8'));
  return reportedTests(report);
}

const plan: Plan = { entries: [] };
for (const [project, browser] of Object.entries(projects)) {
  if (!selected.includes(project)) continue;
  for (let shard = 1; shard <= shards; shard++) {
    const tests = list(`list-${project}-${shard}`, [
      `--project=${project}`,
      `--shard=${shard}/${shards}`,
    ]).map((test) => test.id);
    // A shard without tests gets no job.
    if (tests.length > 0) {
      plan.entries.push({ project, shard, total: shards, browser, tests });
    }
  }
}

// The shards together must be exactly the selected suite. When everything is
// selected, this also catches a configured project that is not listed above.
const everything = selected.length === Object.keys(projects).length;
const problems = identityProblems(
  list(
    'list-selected',
    everything ? [] : selected.map((project) => `--project=${project}`),
  ).map((test) => test.id),
  plan.entries.flatMap((entry) => entry.tests),
);
if (problems.length > 0) {
  throw new Error(`Incomplete shard plan:\n${problems.join('\n')}`);
}

writeFileSync(join(outputDir, 'plan.json'), JSON.stringify(plan));

const matrix = {
  include: plan.entries.map(({ tests: _, ...entry }) => entry),
};
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `matrix=${JSON.stringify(matrix)}\n`,
  );
}
for (const { project, shard, total, tests } of plan.entries) {
  console.log(`${project} ${shard}/${total}: ${tests.length} tests`);
}
