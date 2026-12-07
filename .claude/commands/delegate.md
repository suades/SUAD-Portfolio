---
description: Run tasks through the local worker, verify them cheaply, then merge
argument-hint: T001 [T002 ...]
---
Tasks to run: $ARGUMENTS

Run them ONE AT A TIME, dependencies first. The local GPU can only run one worker well.

For each task:
1. Spawn the `task-runner` subagent with the prompt `T001` (the task id, plus any `--feedback` or `--model` flag). It starts the local worker, waits, and returns a short report. While it runs you may prepare the next task's spec, but do not write the implementation yourself.
2. If the report says FAILED: read only the failure tail it returned. Then either tighten the task spec or tests and rerun with `--feedback "<specific, short>"`, or, if the fix is tiny, make it yourself. Do not rerun the identical prompt.
3. If it says PASSED: run `scripts/specdev/specdev review <id>`. Check these things and nothing else:
   - scope is OK and the fresh acceptance run is PASS
   - the diff does what the task asks, with no hard-coded expected outputs, skipped or weakened tests, swallowed errors, or unrelated edits
4. Approve with `scripts/specdev/specdev merge <id>`. Reject with `scripts/specdev/specdev run <id> --feedback "<specific, short>"` through the subagent again. After 2 rejections for the same task, take it over.
5. Run `scripts/specdev/specdev status` at the end and give me a 5-line summary.

Token rules: do not open files the worker wrote unless the diff looks wrong. Do not paste logs. Prefer the tool's compact output over reading code.
