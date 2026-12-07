---
description: Interview me, then write specs/PROJECT.md for a project or feature
argument-hint: <one-line idea>
---
Turn this idea into a spec that a small local model can build from: $ARGUMENTS

1. Read `specs/TEMPLATE-project.md` and any existing `specs/PROJECT.md`.
2. Ask me at most 5 short questions, using AskUserQuestion with concrete options. Only ask about things that change the design. Decide everything else yourself and list those decisions in the spec.
3. Write `specs/PROJECT.md` from the template. Keep it under about 120 lines: every line is re-read by the local worker on every task, and its prompt processing is slow.
4. Show me a 5-line summary and stop. Do not plan tasks yet.
