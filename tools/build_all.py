#!/usr/bin/env python3
"""Rebuild every served page from src/. Then `git status` shows what changed; a PR's built files must match this build.
Usage: python3 tools/build_all.py [arcade hollowstring hub guide cards]"""
import os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = {'arcade': 'arcade/index.html', 'hollowstring': 'hollowstring/index.html', 'hub': 'index.html', 'guide': 'guide/index.html', 'cards': 'cards/index.html'}
for app in sys.argv[1:] or APPS:
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'src', app, 'build.py')], capture_output=True, text=True)
    print(f'{app:13} -> {APPS[app]:26} {"ok" if r.returncode == 0 else "FAILED"}')
    if r.returncode:
        print(r.stdout[-2000:], r.stderr[-2000:]); sys.exit(1)
