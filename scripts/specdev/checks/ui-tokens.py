#!/usr/bin/env python3
"""CHECK_CMD helper for UI projects: fail when the files a task changed use a CSS variable that no stylesheet defines,
or hard-code a color. The changed files arrive in $SPECDEV_CHANGED. Tests and stylesheets are not checked."""
import os, re, subprocess, sys

changed = [f for f in os.environ.get("SPECDEV_CHANGED", "").split() if f.endswith((".ts", ".tsx")) and ".test." not in f and os.path.exists(f)]
if not changed:
    sys.exit(0)
css = subprocess.run(["git", "ls-files", "*.css"], capture_output=True, text=True).stdout.split()
defined = set()
for f in css:
    defined |= set(re.findall(r"(--[\w-]+)\s*:", open(f, errors="replace").read()))
problems = []
for f in changed:
    src = open(f, errors="replace").read()
    local = set(re.findall(r"""['"](--[\w-]+)['"]\s*:""", src))          # inline custom properties such as '--c'
    for m in re.finditer(r"var\((--[\w${}.-]+)", src):
        name = m.group(1)
        if "${" in name:
            continue                                                    # built from a template; cannot be checked here
        if name not in defined | local:
            line = src.count("\n", 0, m.start()) + 1
            problems.append(f"{f}:{line}: var({name}) is not defined by any stylesheet")
    for m in re.finditer(r"""(?<![\w&])#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(""", src):
        line = src.count("\n", 0, m.start()) + 1
        problems.append(f"{f}:{line}: hard-coded color {m.group(0)!r}; use a var(--token) from design/mission.css")
if problems:
    print("\n".join(problems[:20]))
    base = sorted(n for n in defined if not re.search(r"(Soft|Line)$", n))
    print("Tokens that exist: " + ", ".join(base) + " (and <name>Soft / <name>Line for accent ok warn bad vio rose muted)")
    sys.exit(1)
