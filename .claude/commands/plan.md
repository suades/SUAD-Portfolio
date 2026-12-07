---
description: Split the spec into small tasks, each with committed acceptance tests
argument-hint: [feature or phase, blank = whole project]
---
Plan tasks for: $ARGUMENTS (blank means the whole of `specs/PROJECT.md`).

1. Read `specs/PROJECT.md` and `specs/TEMPLATE-task.md`.
2. Break the work into tasks. One task is one commit that a local 27B model can finish: one behavior, at most 3 files in scope, no refactors mixed in. Order them; use `depends:` only when a task truly needs another one merged first.
3. For every task, write the acceptance tests yourself, before any implementation. They must be small, deterministic and runnable offline. They are the contract; the worker never gets to write its own proof. List them under `protected:` so the runner restores them if the worker touches them.
4. Write `specs/tasks/T001-slug.md`, `T002-slug.md`, and so on, from the template. Every task needs a `test:` command that exits 0 only when the task is done, and a `scope:` listing the files the worker may touch.
5. Commit the tests and task files together: `plan: T001-T00N`. The worker runs in a git worktree, so uncommitted tests would be invisible to it.
6. Show me a table: id, title, depends, test command. Wait for my approval before delegating anything.
