#!/usr/bin/env python3
"""Fetch the owner's new recordings from the private saves repo (branch "recordings", K-074) and read each one with session_read.py.
Usage: python3 tools/session_fetch.py [clone of the saves repo] [private folder]     Read only: it never writes to that repo.
Recordings are private: the folder must be outside this repo."""
import os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); top = os.path.dirname(os.path.dirname(here))
repo = sys.argv[1] if len(sys.argv) > 1 else os.path.join(top, 'guitar-saves'); out = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(top, 'private_audio', 'sessions'))
git = lambda *a, **k: subprocess.run(['git', '-C', repo, *a], capture_output=True, **k)
r = git('fetch', '-q', '--depth', '1', 'origin', '+refs/heads/recordings:refs/remotes/origin/recordings')
if r.returncode: sys.exit('No recordings yet.' if b"couldn't find remote ref" in r.stderr else r.stderr.decode())
names = [n for n in git('ls-tree', '-r', '--name-only', 'origin/recordings', 'recordings/').stdout.decode().split('\n') if n]; new = 0
for n in names:
    d = os.path.join(out, os.path.splitext(os.path.basename(n))[0])
    if os.path.exists(os.path.join(d, 'session.json')): continue
    os.makedirs(d, exist_ok=True); f = os.path.join(d, os.path.basename(n)); open(f, 'wb').write(git('show', 'origin/recordings:' + n).stdout); new += 1
    print('\n=== ' + n, flush=True); subprocess.run([sys.executable, os.path.join(here, 'session_read.py'), f, d])
print(f'\n{new} new of {len(names)} recordings, in {out}')
