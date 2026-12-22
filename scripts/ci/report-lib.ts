// Pure logic for planning shards and verifying their results. The command line
// scripts next to this file do the reading, writing, and process handling.

export type PlanEntry = {
  project: string;
  shard: number;
  total: number;
  browser: boolean;
  // Identities of the tests that this shard must run.
  tests: string[];
};

export type Plan = { entries: PlanEntry[] };

// The parts of Playwright's JSON report that are used here.
export type JsonSuite = {
  title: string;
  specs?: JsonSpec[];
  suites?: JsonSuite[];
};
type JsonSpec = {
  title: string;
  file: string;
  tests: {
    projectName: string;
    expectedStatus: string;
    status: string;
    results: { status?: string }[];
  }[];
};
export type JsonReport = {
  suites: JsonSuite[];
  errors: { message?: string }[];
};

export type ReportedTest = {
  id: string;
  project: string;
  outcome: 'passed' | 'failed' | 'flaky' | 'unrun';
};

// Project, file, every describe title, and test title.
export function testIdentity(
  project: string,
  file: string,
  titles: string[],
): string {
  return JSON.stringify([project, file, ...titles]);
}

export function reportedTests(report: JsonReport): ReportedTest[] {
  const found: ReportedTest[] = [];

  const visit = (suite: JsonSuite, describes: string[]) => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        const last = test.results.at(-1)?.status;
        const unrun =
          last === undefined ||
          last === 'interrupted' ||
          (last === 'skipped' && test.expectedStatus !== 'skipped');
        found.push({
          id: testIdentity(test.projectName, spec.file, [
            ...describes,
            spec.title,
          ]),
          project: test.projectName,
          outcome: unrun
            ? 'unrun'
            : test.status === 'unexpected'
              ? 'failed'
              : test.status === 'flaky'
                ? 'flaky'
                : 'passed',
        });
      }
    }
    for (const child of suite.suites ?? []) {
      visit(child, [...describes, child.title]);
    }
  };

  // The outermost suite is the file itself, which the identity already holds.
  for (const fileSuite of report.suites) visit(fileSuite, []);
  return found;
}

// Compares what ran with what was expected. An empty list means a full match.
export function identityProblems(
  expected: string[],
  actual: string[],
): string[] {
  const problems: string[] = [];
  const wanted = new Set(expected);
  const seen = new Set<string>();

  for (const id of actual) {
    if (seen.has(id)) problems.push(`duplicate test: ${id}`);
    else if (!wanted.has(id)) problems.push(`unexpected test: ${id}`);
    seen.add(id);
  }
  for (const id of wanted) {
    if (!seen.has(id)) problems.push(`missing test: ${id}`);
  }
  return problems;
}

export function resultProblems(
  expected: string[],
  report: JsonReport,
): string[] {
  const tests = reportedTests(report);
  return [
    ...report.errors.map((error) => `run error: ${error.message ?? 'unknown'}`),
    ...identityProblems(
      expected,
      tests.map((test) => test.id),
    ),
    ...tests
      .filter((test) => test.outcome !== 'passed')
      .map((test) => `${test.outcome} test: ${test.id}`),
  ];
}

export type Selection =
  | { state: 'selected'; attempt: number; resultsArtifact: string }
  | { state: 'missing'; reason: string };

// The latest attempt that started a shard is the only one that counts. Results
// of an earlier attempt are never used in its place.
export function selectAttempt(
  artifactNames: string[],
  { project, shard }: Pick<PlanEntry, 'project' | 'shard'>,
): Selection {
  const pattern = new RegExp(
    `^(?:started|results)-${project}-${shard}-attempt-(\\d+)$`,
  );
  const attempts = artifactNames.flatMap((name) => {
    const match = pattern.exec(name);
    return match ? [Number(match[1])] : [];
  });
  if (attempts.length === 0) {
    return { state: 'missing', reason: 'it never started' };
  }

  const attempt = Math.max(...attempts);
  const resultsArtifact = `results-${project}-${shard}-attempt-${attempt}`;
  return artifactNames.includes(resultsArtifact)
    ? { state: 'selected', attempt, resultsArtifact }
    : { state: 'missing', reason: `attempt ${attempt} uploaded no results` };
}

// One job of the workflow run, as listed by the GitHub API for all attempts.
export type JobRecord = {
  name: string;
  run_attempt: number;
  conclusion: string | null;
};

export type JobCheck =
  | { state: 'succeeded' }
  | { state: 'unsuccessful' | 'stale' | 'unknown'; reason: string };

// Must match the name of the test job in the workflow.
export function shardJobName({
  project,
  shard,
  total,
}: Pick<PlanEntry, 'project' | 'shard' | 'total'>): string {
  return `${project} tests (${shard}/${total})`;
}

// A job can stop before it uploads anything, so the artifacts alone cannot show
// that results are current. A successful job has always uploaded them. After an
// unsuccessful one, results of an earlier attempt are stale.
export function checkShardJob(
  jobs: JobRecord[],
  entry: Pick<PlanEntry, 'project' | 'shard' | 'total'>,
  resultsAttempt: number,
): JobCheck {
  const name = shardJobName(entry);
  const [latest] = jobs
    .filter((job) => job.name === name)
    .sort((a, b) => b.run_attempt - a.run_attempt);
  if (!latest) {
    return { state: 'unknown', reason: 'GitHub lists no job for it' };
  }
  if (latest.conclusion === 'success') return { state: 'succeeded' };

  const ended = `its attempt ${latest.run_attempt} job ended with ${latest.conclusion}`;
  return latest.run_attempt > resultsAttempt
    ? {
        state: 'stale',
        reason: `${ended}, so attempt ${resultsAttempt} results are stale`,
      }
    : { state: 'unsuccessful', reason: ended };
}

export function parseCount(
  name: string,
  value: string,
  minimum: number,
  maximum: number,
): number {
  const count = Number(value);
  if (!/^\d+$/.test(value) || count < minimum || count > maximum) {
    throw new Error(
      `${name} must be a whole number from ${minimum} to ${maximum}`,
    );
  }
  return count;
}

// An empty value selects every project.
export function parseProjects(value: string, known: string[]): string[] {
  const names = value
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '');
  const unknown = names.filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown project: ${unknown.join(', ')}. Choose from ${known.join(', ')}`,
    );
  }
  return names.length > 0 ? [...new Set(names)] : known;
}
