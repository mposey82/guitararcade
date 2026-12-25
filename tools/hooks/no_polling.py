#!/usr/bin/env python3
"""No polling (owner, 2026-12-21: "anyone doing regular frequent checkins stop those that's crazy wasteful").

Claude Code PreToolUse hook for Bash (.claude/settings.json). Reads the tool call as JSON on stdin; exit 2 refuses it.
Refused: a sleep of LONG seconds or more (foreground, or a bare background timer), and a foreground while/until loop that sleeps LOOP
seconds or more. Allowed: short sleeps and retries, and a background loop that waits on a condition (one task, one wake-up).
Not caught: a sleep whose length is a variable, or one inside a script file.
Any fault in this hook lets the command through.  Test: python3 tools/hooks/no_polling.py --test
"""
import json, re, sys
LONG, LOOP = 60, 10
UNIT = {'': 1, 's': 1, 'm': 60, 'h': 3600, 'd': 86400}
SLEEP = re.compile(r'(?:^|[;&|(\n{]|\bdo\b|\bthen\b|\belse\b)\s*(?:command\s+|exec\s+)?sleep\s+(\d+(?:\.\d+)?)([smhd]?)(?![\w.])')
MSG = ("Refused (no polling, owner 2026-12-21): no sleep-and-check loops. Start the long run itself with run_in_background and end your turn; "
       "its completion wakes you. A worker with only a run left to wait for commits, reports and ends.")

def code(cmd):
    """The command without heredoc bodies and quoted text; the text of a `bash -c '...'` is kept."""
    cmd = re.sub(r"<<-?\s*(['\"]?)(\w+)\1([^\n]*)\n.*?\n\s*\2(?=\n|$)", r'\3', cmd, flags=re.S)
    inner = [m.group(2) for m in re.finditer(r"\b(?:ba|z|da)?sh\s+-\w*c\s+(['\"])(.*?)\1", cmd, flags=re.S)]
    return '\n'.join([re.sub(r"'[^']*'|\"(?:\\.|[^\"\\])*\"", ' Q ', cmd)] + inner)

def refused(cmd, background=False):
    c = code(cmd)
    s = [float(n) * UNIT[u] for n, u in SLEEP.findall(c)]
    if not s: return False
    loop = re.search(r'\b(?:while|until)\b.*?\bdo\b.*?\bsleep\b', c, flags=re.S) is not None
    if background: return not loop and max(s) >= LONG
    return max(s) >= LONG or (loop and max(s) >= LOOP)

def test():
    H = "cat > n.md <<'EOF'\nrun; sleep 600\nEOF\n"
    cases = [  # (command, background, refuse?)
        ("sleep 595; tail -n 15 mut_all.log | cut -c1-200", False, True), ("sleep 10m && cat x.log", False, True),
        ("while pgrep x; do sleep 30; done", False, True), ("until [ -f done ]; do sleep 20; done; cat done", False, True),
        ("bash -c 'sleep 300; tail log'", False, True), ("sleep 590; tail log", True, True), ("cd a\nsleep 120\nls", False, True),
        ("for i in 1 2 3; do git push && break; sleep 4; done", False, False), ("sleep 5; curl localhost", False, False),
        ("until curl -s localhost; do sleep 1; done", False, False), ("until [ -f done ]; do sleep 30; done", True, False),
        ("python3 run_suite.py", True, False), ('git commit -m "stop it; sleep 600 loops"', False, False), (H + "ls", False, False),
        ("grep -rn 'sleep 595' .", False, False), ("echo nosleep 900", False, False)]
    bad = [(c, b, w) for c, b, w in cases if refused(c, b) != w]
    for x in bad: print('FAIL', x)
    print(f'no_polling: {len(cases) - len(bad)}/{len(cases)} cases ({sum(w for *_, w in cases)} must be refused)')
    return 1 if bad else 0

if __name__ == '__main__':
    if '--test' in sys.argv: sys.exit(test())
    try:
        i = json.load(sys.stdin).get('tool_input') or {}
        no = refused(i.get('command') or '', bool(i.get('run_in_background')))
    except Exception: sys.exit(0)
    if no: print(MSG, file=sys.stderr); sys.exit(2)
