#!/usr/bin/env python3
"""Rebuild every served page from src/. Then `git status` shows what changed; a PR's built files must match this build.
Usage: python3 tools/build_all.py [arcade hollowstring hub guide cards]

Also stamps each page with its version and last edit (K-068, owner 2026-12-29: "so I can at a glance know last edit"). src/versions.json holds
them: when a page's content really changed, its number goes up by one over main and the time is now; a rebuild of the same content changes nothing.
Never edit that file by hand; after a merge conflict in it, take main's and build again."""
import datetime, hashlib, json, os, re, subprocess, sys
from zoneinfo import ZoneInfo
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# the hub last: it shows the versions of the others
APPS = {'arcade': 'arcade/index.html', 'hollowstring': 'hollowstring/index.html', 'guide': 'guide/index.html', 'cards': 'cards/index.html', 'hub': 'index.html'}
VF = os.path.join(ROOT, 'src', 'versions.json')
V = json.load(open(VF, encoding='utf-8')) if os.path.exists(VF) else {}
g = subprocess.run(['git', 'show', 'origin/main:src/versions.json'], cwd=ROOT, capture_output=True, text=True)
MAIN = json.loads(g.stdout) if g.returncode == 0 else {}
STYLE = {'arcade': 'position:absolute;right:14px;bottom:20px;color:#fff6e0;text-shadow:0 1px 3px #000,0 0 6px #000',
         'hollowstring': 'grid-column:1/-1;text-align:center;color:#fff6e0;text-shadow:0 1px 3px #000,0 0 6px #000',
         'guide': 'margin-left:12px', 'cards': 'margin-left:4px;color:#fff'}

def when(v):
    d = datetime.datetime.fromisoformat(v['at']); return f"{d:%b} {d.day}, {d.hour % 12 or 12}:{d:%M} {'AM' if d.hour < 12 else 'PM'}"

def label(app): return f"Version {V[app]['rev']} \u00b7 {when(V[app])}"

def stamp(app):
    path = os.path.join(ROOT, APPS[app]); page = open(path, encoding='utf-8').read(); h = hashlib.sha256(page.encode()).hexdigest()[:16]
    if V.get(app, {}).get('hash') != h:
        m = MAIN.get(app)
        if m and m['hash'] == h: V[app] = m
        else: V[app] = {'rev': (m or V.get(app, {'rev': 0}))['rev'] + 1, 'at': datetime.datetime.now(ZoneInfo('America/New_York')).strftime('%Y-%m-%dT%H:%M'), 'hash': h}
    if app == 'hub':
        for a in ('hollowstring', 'arcade', 'cards'):
            page, n = re.subn(r'(<div class="a">)(?=<a href="\./%s/")' % a, lambda k: f'<p class="s ver">{label(a)}</p>' + k[1], page); assert n == 1, (app, a, n)
    else:   # no quotes in the tag: in some pages it sits inside a script string
        page, n = re.subn(r'(<a class="hubl"[^>]*>All games</a>)', lambda k: k[1] + f'<span class=ver style=white-space:nowrap;font-size:14px;{STYLE[app].replace(" ", "&#32;")}>{label(app)}</span>', page); assert n == 1, (app, n)
    open(path, 'w', encoding='utf-8').write(page)

for app in [a for a in APPS if a in (sys.argv[1:] or APPS)]:
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'src', app, 'build.py')], capture_output=True, text=True)
    if r.returncode == 0: stamp(app)
    print(f'{app:13} -> {APPS[app]:26} {"ok" if r.returncode == 0 else "FAILED"}  {label(app) if r.returncode == 0 else ""}')
    if r.returncode:
        print(r.stdout[-2000:], r.stderr[-2000:]); sys.exit(1)
json.dump(V, open(VF, 'w', encoding='utf-8'), indent=1); open(VF, 'a').write('\n')
