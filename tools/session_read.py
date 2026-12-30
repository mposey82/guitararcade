#!/usr/bin/env python3
"""Take a recording made in Record mode (K-070) apart: the sound as a 48 kHz mono WAV, the log as JSON, and a readable timeline.
Usage: python3 tools/session_read.py <recording> <folder outside this repo>     (needs ffmpeg)
Recordings are private: never keep one, or its log, in this repo."""
import json, os, subprocess, sys
src, out = sys.argv[1], os.path.abspath(sys.argv[2])
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if os.path.commonpath([root, out]) == root: sys.exit('Choose a folder outside this repo: recordings are private.')
os.makedirs(out, exist_ok=True)
raw = open(src, 'rb').read(); i = raw.rfind(b'GASESSION1')
if i < 0: sys.exit('No log in this file: it is only sound, or an app converted it on the way.')
log = json.loads(raw[i + 10:].decode()); name = os.path.join(out, 'session')
json.dump(log, open(name + '.json', 'w'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '48000', name + '.wav'], check=True)
ev = log['ev']; count = lambda k: sum(e[1] == k for e in ev)
import base64
for e in ev:
    if e[1] == 'pic': open(f'{name}-mark-{e[0] / 1000:.1f}s.jpg', 'wb').write(base64.b64decode(e[2].split(',')[1])); e[2] = 'picture'
with open(name + '.txt', 'w') as f:
    for e in ev: f.write(f"{e[0] / 1000:8.2f}  {e[1]:7} {e[2] if len(e) > 2 else ''}\n")
print(f"{log['app']}, {log['version']}, {log['at']}, {log['seconds']:.1f} s; {count('on')} picks, {count('note')} notes, {count('mark')} marked, {count('gap')} slow frames")
for e in ev:
    if e[1] == 'mark':
        print(f"\nMarked at {e[0] / 1000:.2f} s. The 6 seconds before:")
        for x in ev:
            if e[0] - 6000 <= x[0] <= e[0] and x[1] not in ('mark', 'pic', 'chroma'): print(f"  {x[0] / 1000:8.2f}  {x[1]:7} {x[2] if len(x) > 2 else ''}")

# ---- what was asked against what was played (K-072). The 12 notes come from the microphone, not from the game's verdict, so the two can disagree; the disagreements are the point.
# It sorts, it does not prove: listen to the sound at a CHECK before calling it a bug.
NN = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']; SHAPE = {'': (0, 4, 7), 'm': (0, 3, 7), '°': (0, 3, 6)}
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def ranked(c):
    n = sum(v * v for v in c) ** .5 or 1; out = []
    for r in range(12):
        for q, iv in SHAPE.items(): out.append((sum(c[(r + i) % 12] for i in iv) / n / 3 ** .5, NN[r] + q))
    return sorted(out, reverse=True)
def norm(name):
    r = PC[name[0]] + name.count('♯') + name.count('#') - name.count('♭') - (1 if name[1:2] == 'b' else 0)
    return NN[r % 12] + ('°' if '°' in name or 'dim' in name else 'm' if name[1:].lstrip('♯♭#b').startswith('m') and 'maj' not in name else '')
nm = lambda m: NN[m % 12] + str(m // 12 - 1)
wants = [e for e in ev if e[1] == 'want']; rows = []
for i, w in enumerate(wants):
    if len(w) < 3 or not w[2]: continue
    g = w[2]; t0 = w[0]; t1 = wants[i + 1][0] if i + 1 < len(wants) else ev[-1][0]; due = g.get('due')
    span = lambda k, a=t0 - 150, b=t1 + 60: [e for e in ev if e[1] == k and a <= e[0] <= b and len(e) > 2]
    on = [e[0] for e in ev if e[1] == 'on' and t0 - 150 <= e[0] <= t1]; said = [e[2] for e in ev if e[1] in ('result', 'status') and len(e) > 2 and e[2] and t0 < e[0] <= t1 + 120][-1:]
    rims = [e[2] for e in ev if e[1] == 'rim' and len(e) > 2 and e[2] and t0 < e[0] <= t1 + 120]; r = rims[-1] if rims else ''
    off = f"{(min(on, key=lambda x: abs(x - due)) - due) / 1000:+.2f} s" if due is not None and on else ''; played = ''; v = ''
    if g['k'] == 'chord':
        best = [ranked(e[2])[0] for e in span('chroma')]; names = [b[1] for b in best if b[0] > .7]; played = ', '.join(dict.fromkeys(names)); right = names.count(norm(g['n'])) >= 2 or names[:1] == [norm(g['n'])]
        v = 'landed' if r in ('good', 'part') else 'CHECK: it sounded right' if right else 'no strum heard' if not on else f"sounded like {names[0]}" if names else 'strummed, but no clear chord'
    elif 'm' in g:
        got = [e[2] for e in span('note')]; played = ', '.join(nm(m) for m in dict.fromkeys(got))
        v = 'landed' if r in ('good', 'part') else 'CHECK: the right note was heard' if g['m'] in got else 'nothing heard' if not on and not got else f"heard {nm(got[0])}" if got else 'a pick, but no clear note'
    else: v = r or 'nothing recorded'
    rows.append((t0 / 1000, g.get('n') if g['k'] == 'chord' else f"{g['k']} {nm(g['m'])}, {g.get('p', '')}" if 'm' in g else f"{g['k']} {g.get('n', '')}", len(on), off, played, r, v, said[0] if said else ''))
if rows:
    with open(name + '-report.txt', 'w') as f:
        f.write('time s | asked | picks | early/late | played | light | reading | game said\n' + '\n'.join(f'{a:.2f} | {b} | {c} | {d} | {e} | {x} | {y} | {z}' for a, b, c, d, e, x, y, z in rows) + '\n')
    kinds = {}
    for r in rows: k = r[6].split(':')[0].split(' like')[0]; k = 'heard another note' if k.startswith('heard ') else k; kinds[k] = kinds.get(k, 0) + 1
    print(f"\n{len(rows)} things asked: " + ', '.join(f'{n} {k}' for k, n in sorted(kinds.items(), key=lambda x: -x[1])))
    for r in rows:
        if r[6].startswith('CHECK'): print(f"  {r[0]:8.2f} s  asked {r[1]}, played {r[4]}, {r[2]} picks {r[3]}. {r[6]}. Game: {r[7]}")
    print(f"Whole table: {name}-report.txt")
