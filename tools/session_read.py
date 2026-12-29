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
with open(name + '.txt', 'w') as f:
    for e in ev: f.write(f"{e[0] / 1000:8.2f}  {e[1]:7} {e[2] if len(e) > 2 else ''}\n")
print(f"{log['app']}, {log['version']}, {log['at']}, {log['seconds']:.1f} s; {count('on')} picks, {count('note')} notes, {count('mark')} marked, {count('gap')} slow frames")
for e in ev:
    if e[1] == 'mark':
        print(f"\nMarked at {e[0] / 1000:.2f} s. The 6 seconds before:")
        for x in ev:
            if e[0] - 6000 <= x[0] <= e[0] and x[1] != 'mark': print(f"  {x[0] / 1000:8.2f}  {x[1]:7} {x[2] if len(x) > 2 else ''}")
