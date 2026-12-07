# Claude Code usage baseline

This document records manually reported Claude Code usage observations.
Figures are preserved as displayed, are rounded, and have not been
independently verified.

## Observation 1: TC-005 existing-coverage assessment

Planner completion time: 18 seconds.

### Session totals

| Measure        | Reported value |
| -------------- | -------------- |
| Estimated cost | $0.2313        |
| API duration   | 34 seconds     |
| Wall duration  | 2m 48s         |

### Usage by model

| Model      | Input | Output | Cache read | Cache write | Estimated cost |
| ---------- | ----- | ------ | ---------- | ----------- | -------------- |
| Sonnet 5.5 | 1.0k  | 4.4k   | 266.8k     | 48.0k       | $0.2310        |
| Haiku 5.5  | 1.4k  | 313    | none       | none        | $0.0003        |

### Cache, context, and tooling

| Measure             | Reported value                          |
| ------------------- | --------------------------------------- |
| Main prompt cache   | 4 requests, 87% cached input, no misses |
| Main context        | 50.3k / 400k                            |
| Available MCP tools | 103, loaded on demand                   |
| Available skills    | 30                                      |

## Limitations

- The cost, duration, and model figures are session totals, not isolated
  planner measurements.
- The resolved planner model and reasoning effort are unconfirmed.
- The correctness of the planner report has not been assessed here.
- The earlier context snapshot used a different configuration, so it is
  not a controlled before/after comparison.
- No savings or hard budget enforcement has been demonstrated.

## Observation 2: Turn-limit enforcement probe

Parent-reported results. The limitations above predate this probe and
Observation 3.

- A temporary planner copy was configured with `maxTurns: 1`.
- One invocation launched successfully.
- The runtime explicitly reported stopping at the 1-turn limit, marked
  the result partial, and delivered no completed report.
- The agent was not resumed or replaced.
- The temporary agent was removed.

This demonstrates turn-limit enforcement for this probe, not cost savings.

## Observation 3: Normal TC-005 assessment

Parent-reported results.

- The existing test-planner was configured with `maxTurns: 12`, with no
  override.
- It was invoked once, with no resume or retry.
- It delivered a complete static assessment.
- No turn-limit or partial-result notice was received.
- Reported completion duration: 32 seconds.
- The actual turn count and resolved planner model are unknown.
- The parent did not independently verify the coverage conclusions.
- No tests or validation were executed during the assessment.

This observation does not show that 12 is an optimal limit.

## Session usage snapshots

| Measure            | Before     | After      | Difference |
| ------------------ | ---------- | ---------- | ---------- |
| Estimated cost     | $0.1634    | $0.3638    | $0.2004    |
| API duration       | 23 seconds | 79 seconds | 56 seconds |
| Sonnet output      | 2.2k       | 9.7k       | 7.5k       |
| Sonnet cache read  | 351.8k     | 682.5k     | 330.7k     |
| Sonnet cache write | 28.2k      | 58.4k      | 30.2k      |

- Differences are calculated from the displayed, rounded values.
- They cover the session interval between the two snapshots, including
  parent and auxiliary work. They are not isolated planner usage.
- Estimated cost is not an actual subscription charge.
- These figures do not demonstrate savings.
