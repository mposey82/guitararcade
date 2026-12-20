#!/usr/bin/env python3
"""Guitar arcade Kanban: one Markdown file per card in kanban/cards/K-###.md.
Adapted from RFDesignTools' kanban.py (same card format, columns and commands), cut down to what this repo needs.
Standard library only. Run from the repo root:
  python3 kanban/kanban.py check | board | page | mine <role>
  python3 kanban/kanban.py new --title "..." --type feature --assignee lead [--column ready] [--pr 12]
  python3 kanban/kanban.py move K-003 in-progress | block K-003 "owner: question" | unblock K-003 | note K-003 "text"
"""
import argparse, datetime, html, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
CARDS = os.path.join(ROOT, 'cards')
COLUMNS = ['backlog', 'ready', 'in-progress', 'review', 'verify', 'done']
LABEL = {'backlog': 'Backlog', 'ready': 'Ready', 'in-progress': 'In progress', 'review': 'Review', 'verify': 'Verify', 'done': 'Done'}
TYPES = ['feature', 'bug', 'test', 'design', 'process', 'decision', 'chore']
ASSIGNEES = ['owner', 'lead', 'dev', 'qa']
ROLE = {'owner': 'You', 'lead': 'Lead', 'dev': 'Dev (subagent)', 'qa': 'QA (independent)'}
WIP = {'lead': 2, 'dev': 1, 'qa': 1, 'owner': 99}   # most cards in progress at once per role
LIVE = [('Hub', 'https://mposey82.github.io/guitararcade/'), ('Arcade', 'https://mposey82.github.io/guitararcade/arcade/'),
        ('Hollowstring', 'https://mposey82.github.io/guitararcade/hollowstring/'), ('Field guide', 'https://mposey82.github.io/guitararcade/guide/'),
        ('Theory cards', 'https://mposey82.github.io/guitararcade/cards/'), ('Repo', 'https://github.com/mposey82/guitararcade'),
        ('Pull requests', 'https://github.com/mposey82/guitararcade/pulls')]
REQUIRED = ['id', 'title', 'type', 'assignee', 'column', 'created']
OPTIONAL = ['blocked', 'pr', 'branch', 'verifier']

def today():
    return datetime.date.today().isoformat()

def parse(path):
    txt = open(path, encoding='utf-8').read()
    m = re.match(r'---\n(.*?)\n---\n?(.*)', txt, re.S)
    if not m:
        raise ValueError(f'{path}: no header')
    head, body = m.group(1), m.group(2)
    c = {'moves': [], 'body': body, 'path': path}
    for line in head.split('\n'):
        if not line.strip():
            continue
        k, _, v = line.partition(':')
        k, v = k.strip(), v.split(' #')[0].strip() if k.strip() != 'blocked' and k.strip() != 'title' else v.strip()
        if k == 'move':
            c['moves'].append(v)
        else:
            c[k] = v
    return c

def write(c):
    lines = ['---'] + [f'{k}: {c[k]}' for k in REQUIRED + OPTIONAL if c.get(k)] + [f'move: {m}' for m in c['moves']] + ['---']
    with open(c['path'], 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n' + c['body'].lstrip('\n'))

def load():
    if not os.path.isdir(CARDS):
        return []
    return sorted((parse(os.path.join(CARDS, f)) for f in os.listdir(CARDS) if re.match(r'K-\d{3,}\.md$', f)), key=lambda c: int(c['id'][2:]))

def find(cards, cid):
    cid = cid.upper() if cid.upper().startswith('K-') else f'K-{int(cid):03d}'
    for c in cards:
        if c['id'] == cid:
            return c
    sys.exit(f'no card {cid}')

def problems(cards):
    out, seen = [], set()
    for c in cards:
        n = os.path.basename(c['path'])
        for k in REQUIRED:
            if not c.get(k):
                out.append(f'{n}: missing {k}')
        if c.get('id') in seen:
            out.append(f'{n}: duplicate id {c["id"]}')
        seen.add(c.get('id'))
        if c.get('id') and n != c['id'] + '.md':
            out.append(f'{n}: file name does not match id {c["id"]}')
        if c.get('column') not in COLUMNS:
            out.append(f'{n}: unknown column {c.get("column")}')
        if c.get('type') not in TYPES:
            out.append(f'{n}: unknown type {c.get("type")}')
        if c.get('assignee') not in ASSIGNEES:
            out.append(f'{n}: unknown assignee {c.get("assignee")}')
        if not c['moves'] or c['moves'][-1].split()[-1] != c.get('column'):
            out.append(f'{n}: last move line must equal column {c.get("column")}')
        if re.search(r'^\s*-?\s*blocked:', c['body'], re.M):
            out.append(f'{n}: a "blocked:" line in the notes is invisible to the board; use `kanban.py block`')
        if c.get('column') == 'verify' and not c.get('verifier'):
            out.append(f'{n}: a Verify card needs a verifier')
        if re.search(r'^(<<<<<<<|=======|>>>>>>>)', open(c['path'], encoding='utf-8').read(), re.M):
            out.append(f'{n}: merge conflict markers')
    for role, lim in WIP.items():
        n = sum(1 for c in cards if c.get('column') == 'in-progress' and c.get('assignee') == role)
        if n > lim:
            out.append(f'WIP: {role} has {n} cards in progress (limit {lim})')
    return out

def age(c):
    d = c['moves'][-1].split()[0] if c['moves'] else c['created']
    try:
        return (datetime.date.today() - datetime.date.fromisoformat(d)).days
    except ValueError:
        return 0

def goal(c):
    m = re.search(r'## Goal\n(.*?)(\n## |\Z)', c['body'], re.S)
    return m.group(1).strip() if m else ''

def board_md(cards):
    out = ['# Board', '', f'Generated by `kanban/kanban.py board` on {today()}. Do not edit by hand; a merge conflict here is fixed by regenerating.', '']
    out.append('Live: ' + ' · '.join(f'[{n}]({u})' for n, u in LIVE))
    out.append('')
    out.append('Counts: ' + ', '.join(f'{LABEL[k]} {sum(1 for c in cards if c["column"] == k)}' for k in COLUMNS))
    out.append('WIP: ' + ', '.join(f'{r} {sum(1 for c in cards if c["column"] == "in-progress" and c["assignee"] == r)}/{WIP[r]}' for r in ASSIGNEES if r != 'owner'))
    wait = [c for c in cards if c.get('blocked') or (c['column'] == 'verify' and c.get('verifier') == 'owner')]
    out += ['', '## Waiting on someone', '']
    out += [f'- **{c["id"]}** {c["title"]}: ' + (c['blocked'] if c.get('blocked') else 'verify (owner)') for c in wait] or ['- nothing']
    for k in COLUMNS:
        cs = [c for c in cards if c['column'] == k]
        out += ['', f'## {LABEL[k]} ({len(cs)})', '']
        out += [f'- **{c["id"]}** {c["title"]} ({c["type"]}, {c["assignee"]}{", PR #" + c["pr"] if c.get("pr") else ""}{", " + str(age(c)) + " d" if k != "done" else ""})' for c in cs] or ['- none']
    return '\n'.join(out) + '\n'

PAGE = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guitar Kanban</title>
<style>:root{--bg:#f6f4fb;--fg:#1d1733;--card:#fff;--soft:#5e5680;--line:#ddd6ee;--key:#6a4fd0;--warn:#b2541a}
@media (prefers-color-scheme:dark){:root{--bg:#141022;--fg:#f1ecff;--card:#211a38;--soft:#b3a8d8;--line:#3a3060;--key:#a58cff;--warn:#ffa66a}}
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;background:var(--bg);color:var(--fg)}
header{padding:16px 18px 6px}h1{margin:0 0 4px;font-size:24px}p.s{margin:0;color:var(--soft);font-size:14px}
.live{display:flex;flex-wrap:wrap;gap:8px;padding:4px 18px 2px}.live a{background:var(--key);color:#fff;text-decoration:none;border-radius:20px;padding:6px 14px;font-weight:600;font-size:15px}@media (prefers-color-scheme:dark){.live a{color:#141022}}
.counts{display:flex;flex-wrap:wrap;gap:8px;padding:8px 18px}.counts span{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:3px 12px;font-size:14px}
.wait{margin:10px 18px;padding:12px 14px;border-radius:12px;border:2px solid var(--warn);background:var(--card)}.wait h2{margin:0 0 6px;font-size:17px}.wait li{margin:4px 0}
.cols{display:grid;grid-template-columns:repeat(6,minmax(220px,1fr));gap:12px;padding:12px 18px 30px;overflow-x:auto}
@media (max-width:760px){.cols{grid-template-columns:1fr}}
.col h2{font-size:15px;margin:0 0 8px;text-transform:uppercase;letter-spacing:.05em;color:var(--soft)}
details{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--key);border-radius:10px;margin:0 0 8px;padding:8px 10px}
summary{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}.id{font-weight:700;color:var(--key)}.meta{display:block;font-size:13px;color:var(--soft);margin-top:2px}
.b{color:var(--warn);font-weight:600}.body{font-size:14px;white-space:pre-wrap;margin-top:8px;border-top:1px solid var(--line);padding-top:6px}a{color:var(--key)}</style></head><body>
<header><h1>Guitar Kanban</h1><p class="s">__STAMP__</p></header><nav class="live" aria-label="Live links">__LIVE__</nav><div class="counts">__COUNTS__</div>__WAIT__<main class="cols">__COLS__</main></body></html>"""

def page(cards, commit):
    e = html.escape
    counts = ''.join(f'<span>{LABEL[k]} <b>{sum(1 for c in cards if c["column"] == k)}</b></span>' for k in COLUMNS)
    wait = [c for c in cards if c.get('blocked') or (c['column'] == 'verify' and c.get('verifier') == 'owner')]
    wait_html = ('<section class="wait" aria-label="Waiting on you"><h2>Waiting on you</h2><ul>' + ''.join(
        f'<li><span class="id">{c["id"]}</span> {e(c["title"])}: {e(c["blocked"] if c.get("blocked") else "check it and approve or send back")}</li>' for c in wait) + '</ul></section>') if wait else ''
    def card(c):
        pr = f' · <a href="https://github.com/mposey82/guitararcade/pull/{e(c["pr"])}">PR #{e(c["pr"])}</a>' if c.get('pr') else ''
        bl = f'<span class="meta b">Waiting: {e(c["blocked"])}</span>' if c.get('blocked') else ''
        return (f'<details><summary><span class="id">{c["id"]}</span> {e(c["title"])}<span class="meta">{ROLE.get(c["assignee"], c["assignee"])} · {c["type"]}'
                f'{" · " + str(age(c)) + " d here" if c["column"] != "done" else ""}{pr}</span>{bl}</summary><div class="body">{e(c["body"].strip())}</div></details>')
    cols = ''.join(f'<section class="col"><h2>{LABEL[k]} ({sum(1 for c in cards if c["column"] == k)})</h2>' +
                   ''.join(card(c) for c in (sorted([c for c in cards if c['column'] == k], key=lambda c: c['moves'][-1], reverse=True)[:30] if k == 'done' else [c for c in cards if c['column'] == k])) + '</section>' for k in COLUMNS)
    return (PAGE.replace('__STAMP__', f'Updated {today()}, commit {e(commit)}').replace('__REPO__', 'https://github.com/mposey82/guitararcade')
            .replace('__COUNTS__', counts).replace('__LIVE__', ''.join(f'<a href="{u}">{n}</a>' for n, u in LIVE)).replace('__WAIT__', wait_html).replace('__COLS__', cols))

def next_id(cards):
    return f'K-{max([int(c["id"][2:]) for c in cards] + [0]) + 1:03d}'

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('check'); sp.add_parser('board'); sp.add_parser('page')
    p = sp.add_parser('mine'); p.add_argument('role')
    p = sp.add_parser('new'); p.add_argument('--title', required=True); p.add_argument('--type', required=True, choices=TYPES)
    p.add_argument('--assignee', required=True, choices=ASSIGNEES); p.add_argument('--column', default='backlog', choices=COLUMNS)
    p.add_argument('--goal', default=''); p.add_argument('--done-when', default=''); p.add_argument('--pr', default='')
    p = sp.add_parser('move'); p.add_argument('id'); p.add_argument('column', choices=COLUMNS); p.add_argument('--verifier', default='')
    p = sp.add_parser('block'); p.add_argument('id'); p.add_argument('question')
    p = sp.add_parser('unblock'); p.add_argument('id')
    p = sp.add_parser('note'); p.add_argument('id'); p.add_argument('text')
    p = sp.add_parser('set'); p.add_argument('id'); p.add_argument('field', choices=['pr', 'branch', 'assignee', 'title', 'verifier']); p.add_argument('value')
    a = ap.parse_args()
    cards = load()
    if a.cmd == 'check':
        pr = problems(cards)
        print('\n'.join(pr + [f'{len(pr)} problems']))
        sys.exit(1 if pr else 0)
    if a.cmd == 'board':
        open(os.path.join(ROOT, 'BOARD.md'), 'w', encoding='utf-8').write(board_md(cards)); print('wrote kanban/BOARD.md'); return
    if a.cmd == 'page':
        commit = os.popen('git rev-parse --short HEAD 2>/dev/null').read().strip() or 'uncommitted'
        open(os.path.join(ROOT, 'board.html'), 'w', encoding='utf-8').write(page(cards, commit)); print('wrote kanban/board.html'); return
    if a.cmd == 'mine':
        for c in cards:
            if c['assignee'] == a.role and c['column'] != 'done':
                print(f'{c["id"]} [{c["column"]}] {c["title"]}' + (f'  WAITING: {c["blocked"]}' if c.get('blocked') else ''))
        return
    if a.cmd == 'new':
        os.makedirs(CARDS, exist_ok=True)
        cid = next_id(cards)
        c = {'id': cid, 'title': a.title, 'type': a.type, 'assignee': a.assignee, 'column': a.column, 'created': today(), 'pr': a.pr,
             'moves': [f'{today()} {a.column}'], 'path': os.path.join(CARDS, cid + '.md'),
             'body': f'## Goal\n{a.goal}\n\n## Done when\n{a.done_when}\n\n## Notes\n'}
        write(c); print(cid); return
    c = find(cards, a.id)
    if a.cmd == 'move':
        if a.column == 'in-progress':
            n = sum(1 for x in cards if x['column'] == 'in-progress' and x['assignee'] == c['assignee'] and x is not c)
            if n >= WIP[c['assignee']]:
                sys.exit(f'refused: {c["assignee"]} already has {n} in progress (limit {WIP[c["assignee"]]})')
        if a.column == 'verify':
            c['verifier'] = a.verifier or c.get('verifier') or 'owner'
        c['column'] = a.column; c['moves'].append(f'{today()} {a.column}')
    elif a.cmd == 'block':
        c['blocked'] = a.question
    elif a.cmd == 'unblock':
        c.pop('blocked', None)
    elif a.cmd == 'note':
        c['body'] = c['body'].rstrip('\n') + f'\n- {today()}: {a.text}\n'
    elif a.cmd == 'set':
        c[a.field] = a.value
    write(c); print(f'{c["id"]}: {a.cmd} done')

if __name__ == '__main__':
    main()
