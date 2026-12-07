---
id: T001
title: Short imperative title
depends:
test: python3 -m pytest tests/test_thing.py -q
protected: tests/test_thing.py
scope: src/thing.py
context: specs/parts/02-thing.md#Section heading
review: the specific things the reviewer must verify that tests cannot (bad input, missing data, security)
---
## Goal
One or two sentences: the single behavior this commit adds.

## Interface
Exact function names, signatures, inputs and outputs the tests rely on. Paste types; do not describe them.

## Acceptance
- One bullet per behavior the tests check. Put exact strings, formats and numbers in the bullet; the worker copies them.
- If an answer depends on a case the tests only imply (a missing key, an empty list, a tie), state the answer here.

## Edge cases
- Bad or missing input and what must happen (throw with a message naming the field, return null, skip).
- Rows or values that real data has but the tests do not (paste 1-2 real samples if the task reads real data).
- Security-sensitive tasks: the adversarial inputs the reviewer will try (encoded paths, symlinks, injection, ordering races).

## Notes
- Imports and conventions the code must follow ("import X from ../../y").
- Things to avoid.

<!--
Front matter
  test:       command that exits 0 only when the task is done (required)
  protected:  acceptance test files the worker must not edit; commit them first (required)
  scope:      files the worker may create or edit; globs allowed; trailing / = directory (required)
  depends:    comma-separated task ids that must be merged first
  context:    extra files the runner pastes into the worker's prompt, comma separated; `path#Heading` pastes only that
              markdown section (headings must not contain commas). Tests, PROJECT.md, files imported by the tests and
              files named in this body are pasted automatically.
  review:     one line shown to the reviewer at `specdev review`; list what only a human read can catch
  timeout_min: round limit for an unusually hard task (default ROUND_TIMEOUT_MIN, 30)

Sizing (a local 27B writes about 14 tokens/s, so output length is the cost)
  - One behavior, one or two files, about 120 lines of output or less (about 3 minutes of generation).
  - More than 8 acceptance bullets, or more than 8 exact strings, or a list of regexes: split the task, or put the
    strings/regexes verbatim in a table in the task so the worker copies instead of deriving them.
  - A task that mixes a parser with rules about its output is two tasks.

Before the worker sees it: run `scripts/specdev/specdev lint`. Read the test as the worker would: is every expectation
derivable from this text? Does any test share state across cases (one database, one clock) that this text does not mention?
-->
