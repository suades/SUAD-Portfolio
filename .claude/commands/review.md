---
description: Review one passed task and approve or reject it
argument-hint: T001
---
Review task $ARGUMENTS.

1. Run `scripts/specdev/specdev review $ARGUMENTS`.
2. Judge only: scope OK, fresh acceptance PASS, and a diff that matches the task without cheating (hard-coded outputs, weakened or skipped tests, swallowed errors, unrelated edits).
3. If it is good, run `scripts/specdev/specdev merge $ARGUMENTS`. If not, tell me the specific problem in one line and rerun with `--feedback`.
