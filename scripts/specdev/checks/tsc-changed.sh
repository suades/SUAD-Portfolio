#!/bin/sh
# CHECK_CMD for TypeScript projects: fail only on type errors located in files this task changed.
# specdev passes the changed files in $SPECDEV_CHANGED. Errors elsewhere (for example acceptance tests written
# ahead of time that import modules which do not exist yet) must not block an unrelated task.
[ -n "$SPECDEV_CHANGED" ] || exit 0
out=$(npx --no-install tsc --noEmit -p . 2>&1)
fail=0
for f in $SPECDEV_CHANGED; do
  case "$f" in
    *.ts|*.tsx) printf '%s\n' "$out" | grep -F "$f(" && fail=1 ;;
  esac
done
exit $fail
