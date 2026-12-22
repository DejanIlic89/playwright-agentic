// Selects each shard's latest results, verifies them against the plan, and
// merges them into one report.
// Usage: node scripts/ci/report.ts <artifacts> <output directory> <jobs file>
// The jobs file holds one JSON job record per line.
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { runPlaywright } from './playwright-cli.ts';
import {
  checkShardJob,
  identityProblems,
  reportedTests,
  resultProblems,
  selectAttempt,
  type JobRecord,
  type JsonReport,
  type Plan,
} from './report-lib.ts';

const artifactsDir = resolve(process.argv[2]);
const outputDir = resolve(process.argv[3]);
const blobsDir = join(outputDir, 'blobs');
mkdirSync(blobsDir, { recursive: true });

const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8'));
const names = readdirSync(artifactsDir);
const jobs: JobRecord[] = readFileSync(process.argv[4], 'utf8')
  .split('\n')
  .filter((line) => line.trim() !== '')
  .map((line) => JSON.parse(line));

function readPlan(): Plan {
  const attempts = names.flatMap((name) => {
    const match = /^plan-attempt-(\d+)$/.exec(name);
    return match ? [Number(match[1])] : [];
  });
  // A single downloaded artifact is not placed in a directory of its own.
  const directory = attempts.length
    ? join(artifactsDir, `plan-attempt-${Math.max(...attempts)}`)
    : artifactsDir;
  return readJson<Plan>(join(directory, 'plan.json'));
}

const problems: string[] = [];
let incomplete = false;
const mergeable: string[] = [];
const selected: string[] = [];

for (const entry of readPlan().entries) {
  const label = `${entry.project} ${entry.shard}/${entry.total}`;
  const missing = (reason: string) => {
    incomplete = true;
    problems.push(`${label}: missing results, ${reason}`);
  };

  const selection = selectAttempt(names, entry);
  if (selection.state === 'missing') {
    missing(selection.reason);
    continue;
  }

  const job = checkShardJob(jobs, entry, selection.attempt);
  if (job.state === 'stale') {
    missing(job.reason);
    continue;
  }
  // Without a job record the results are kept, but cannot count as complete.
  if (job.state === 'unknown') incomplete = true;
  if (job.state !== 'succeeded') problems.push(`${label}: ${job.reason}`);

  const directory = join(artifactsDir, selection.resultsArtifact);
  const blob = join(directory, 'blob.zip');
  let report: JsonReport;
  try {
    report = readJson<JsonReport>(join(directory, 'results.json'));
    if (!existsSync(blob)) throw new Error('no blob report');
  } catch {
    missing(`attempt ${selection.attempt} has no complete results`);
    continue;
  }

  const found = resultProblems(entry.tests, report);
  if (found.some((problem) => /^(missing|unrun) test/.test(problem))) {
    incomplete = true;
  }
  problems.push(...found.map((problem) => `${label}: ${problem}`));
  selected.push(`${label}: attempt ${selection.attempt}`);
  mergeable.push(...entry.tests);
  copyFileSync(blob, join(blobsDir, `${entry.project}-${entry.shard}.zip`));
}

if (selected.length > 0) {
  const mergedFile = join(outputDir, 'results.json');
  const { status } = runPlaywright(
    ['merge-reports', '--reporter=html,json', blobsDir],
    {
      PLAYWRIGHT_HTML_OUTPUT_DIR: join(outputDir, 'html'),
      PLAYWRIGHT_HTML_OPEN: 'never',
      PLAYWRIGHT_JSON_OUTPUT_FILE: mergedFile,
    },
  );
  if (status !== 0 || !existsSync(mergedFile)) {
    incomplete = true;
    problems.push('merging the reports failed');
  } else {
    const merged = reportedTests(readJson<JsonReport>(mergedFile));
    const differences = identityProblems(
      mergeable,
      merged.map((test) => test.id),
    );
    if (differences.length > 0) incomplete = true;
    problems.push(...differences.map((problem) => `merged: ${problem}`));
  }
} else {
  incomplete = true;
}

const complete = !incomplete;
const passed = complete && problems.length === 0;
const summary = [
  `## Test report: ${passed ? 'passed' : complete ? 'failed' : 'INCOMPLETE'}`,
  '',
  ...selected.map((line) => `- ${line}`),
  ...(problems.length > 0
    ? ['', '### Problems', '', ...problems.map((problem) => `- ${problem}`)]
    : []),
  '',
].join('\n');

console.log(summary);
writeFileSync(join(outputDir, 'summary.md'), summary);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
}
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `status=${complete ? 'complete' : 'incomplete'}\npassed=${passed}\n`,
  );
}
