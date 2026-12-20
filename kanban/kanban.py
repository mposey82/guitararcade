#!/usr/bin/env python3
"""Kanban for Guitar arcade: one file per card, a generated board, a cumulative flow diagram, daily reports.

The same code as RFDesignTools kanban/kanban.py (branch `board`, commit ae7ce73, 2026-12-20; owner 2026-12-20: "please use same
code as Kanban as other repositories"). Only the lines marked "guitararcade:" differ: the roles, the card types, the links and
the board text. Take later fixes from RFDesignTools the same way.

Standard library only, so every agent can run it anywhere. Run from the repo root:

  python3 kanban/kanban.py check                     validate every card (run before every commit)
  python3 kanban/kanban.py --board <command> [--card K-###]   run any command on the `board` branch's copy (.board/); commit and push
  python3 kanban/kanban.py board                     regenerate kanban/BOARD.md (open cards + Done of the last 7 days)
  python3 kanban/kanban.py mine ROLE                 open cards assigned to ROLE, one line each
  python3 kanban/kanban.py summary                   one line per open card, by column
  python3 kanban/kanban.py archive [--days N]        move Done cards older than N days (default 7) to kanban/archive/
  python3 kanban/kanban.py new --title T --type TYPE --assignee WHO [--column C] [--release R]
  python3 kanban/kanban.py move K-007 review         move a card (records today's New York date)
  python3 kanban/kanban.py block K-007 "question" [--recommend "..."]  flag a card as waiting
  python3 kanban/kanban.py unblock K-007
  python3 kanban/kanban.py cfd [--out kanban/cfd.svg]                 cumulative flow diagram
  python3 kanban/kanban.py report [--date YYYY-MM-DD | --yesterday] [--kind daily|weekly] [--github gh.json]
                                                     snapshot the board, decide whether a report is due, and if so
                                                     write it in the shared nightly format (Gmail-safe HTML, plain
                                                     text, Markdown, SVG) and print the subject and text
  python3 kanban/kanban.py snapshot [--date YYYY-MM-DD]                 the board's end-of-day state, written once
  python3 kanban/kanban.py sent daily|weekly [--date YYYY-MM-DD]       record that a report was emailed
  python3 kanban/kanban.py page                      kanban/board.html, the page published as the pinned Artifact
  python3 kanban/kanban.py apply actions.json        apply the owner's moves and notes saved on the board page

Card file kanban/cards/K-###.md: a front-matter block of `key: value` lines, then free Markdown.
  id, title, type, assignee, column, release, created   one each
  blocked                                               optional: who it waits on and the question
  recommend, pr                                         optional: the lead's recommendation on an owner decision; the PR
  move                                                  repeated, oldest first: "YYYY-MM-DD column"
The last move must equal `column`. History is never rewritten: a card moves forward or back by
adding a move line.
"""
import argparse, datetime as dt, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
CARDS = os.path.join(ROOT, 'cards')
ARCHIVE = os.path.join(ROOT, 'archive')               # Done cards older than a week (K-501): same file names, kept out of the open board
COLUMNS = ['backlog', 'ready', 'in-progress', 'review', 'verify', 'done']
LABEL = {'backlog': 'Backlog', 'ready': 'Ready', 'in-progress': 'In progress', 'review': 'Review', 'verify': 'Verify',
         'done': 'Done'}
TYPES = ['feature', 'model', 'report', 'verification', 'bug', 'process', 'decision', 'chore', 'design', 'test']   # guitararcade: + design, test
ASSIGNEES = ['owner', 'lead', 'dev', 'qa']   # guitararcade: AGENTS.md section 1 (owner, lead, Sonnet dev, independent QA)
TEAMS = {'top': ['lead'], 'arcade': ['dev', 'qa']}   # guitararcade: one team
WIP_IN_PROGRESS = {'lead': 2, 'dev': 1, 'qa': 1}    # guitararcade: AGENTS.md section 2; owner cards are not limited
# Flow limits: RFDesignTools' (owner, 2026-12-13, K-392), unchanged.
LIMITS = {  # limit: (soft, hard); per team unless named board; hard None = none
    'flow': (4, 6),          # In progress + Review per team
    'review': (2, 4),        # Review per team
    'review-age': (3, 7),    # days a card sits in Review; hard: the team starts no new card while one is over
    'board': (9, 12),        # In progress + Review, all teams
    'verify': (4, None),     # Verify cards (the owner's queue): soft only; the lead sends one batched message
}
VERIFY_AGE_SOFT = 5          # days in Verify before the lead's batched message
OVERRIDES = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wip_overrides.json')
REQUIRED = ['id', 'title', 'type', 'assignee', 'column', 'release', 'created']
OPTIONAL = ['blocked', 'recommend', 'pr']                 # recommend: shown beside an owner decision; pr: its PR

def today():
    """Today's date in New York (owner's report day). Move lines before 2026-10-09 carry UTC dates."""
    return ny_date(dt.datetime.now(dt.timezone.utc))

def ny_date(u):
    """The New York date of a UTC instant (a datetime, or an ISO string such as a board action's `at`)."""
    if isinstance(u, str):
        u = dt.datetime.fromisoformat(u.replace('Z', '+00:00'))
    if u.tzinfo is None:
        u = u.replace(tzinfo=dt.timezone.utc)
    try:
        from zoneinfo import ZoneInfo
        return u.astimezone(ZoneInfo('America/New_York')).date().isoformat()
    except Exception:                                   # no tz database: US Eastern rule, DST 2nd Sun Mar to 1st Sun Nov
        u = u.astimezone(dt.timezone.utc); y = u.year
        sun = lambda m, n: dt.datetime(y, m, 1 + (6 - dt.date(y, m, 1).weekday()) % 7 + 7 * (n - 1), tzinfo=dt.timezone.utc)
        dst = sun(3, 2) + dt.timedelta(hours=7) <= u < sun(11, 1) + dt.timedelta(hours=6)
        return (u - dt.timedelta(hours=4 if dst else 5)).date().isoformat()

def parse(path):
    text = open(path, encoding='utf-8').read()
    m = re.match(r'---\n(.*?)\n---\n?(.*)', text, re.S)
    if not m:
        raise ValueError(f'{path}: no front-matter block')
    card, moves = {'path': path, 'body': m.group(2)}, []
    for ln in m.group(1).splitlines():
        if not ln.strip():
            continue
        k, sep, v = ln.partition(':')
        if not sep:
            raise ValueError(f'{path}: bad line {ln!r}')
        k, v = k.strip(), v.strip()
        if k == 'move':
            d, _, c = v.partition(' ')
            moves.append((d.strip(), c.strip()))
        else:
            card[k] = v
    card['moves'] = moves
    return card

def write(card):
    keys = REQUIRED + [k for k in OPTIONAL if card.get(k)]
    head = [f'{k}: {card[k]}' for k in keys] + [f'move: {d} {c}' for d, c in card['moves']]
    with open(card['path'], 'w', encoding='utf-8') as fh:
        fh.write('---\n' + '\n'.join(head) + '\n---\n' + card['body'].lstrip('\n'))

def load(archived=True):
    """every card; archived=False leaves out kanban/archive/ (the open board, mine, summary)"""
    out = []
    for d in [CARDS] + ([ARCHIVE] if archived and os.path.isdir(ARCHIVE) else []):
        for fn in sorted(os.listdir(d)):
            if fn.endswith('.md'):
                out.append(parse(os.path.join(d, fn)))
    return sorted(out, key=lambda c: c['id'])

def find(cards, cid):
    for c in cards:
        if c['id'] == cid:
            return c
    sys.exit(f'no card {cid}')

def problems(cards):
    errs, seen = [], set()
    for c in cards:
        name = os.path.basename(c['path'])
        for k in REQUIRED:
            if not c.get(k):
                errs.append(f'{name}: missing {k}')
        if c.get('id') in seen:
            errs.append(f'{name}: duplicate id {c.get("id")}')
        seen.add(c.get('id'))
        if c.get('id') and name != c['id'] + '.md':
            errs.append(f'{name}: file name does not match id {c["id"]}')
        # K-396 (owner, 2026-10-28: "board doesn't reflect this"): the board reads only the header's blocked field
        if any(ln.startswith('blocked:') for ln in c['body'].splitlines()):
            errs.append(f'{name}: a "blocked:" line in the notes is not read by the board or the report; '
                        f'set it with kanban.py block {c.get("id")} "owner: <the question in full>" (one per card, in the header)')
        if c.get('column') not in COLUMNS:
            errs.append(f'{name}: column {c.get("column")!r} not one of {COLUMNS}')
        if re.search(r'^(<<<<<<<|=======|>>>>>>>)( |$)', c.get('body', ''), re.M):
            errs.append(f'{name}: unresolved merge conflict markers')
        if c.get('type') not in TYPES:
            errs.append(f'{name}: type {c.get("type")!r} not one of {TYPES}')
        if c.get('assignee') not in ASSIGNEES:
            errs.append(f'{name}: assignee {c.get("assignee")!r} not one of {ASSIGNEES}')
        if not c['moves']:
            errs.append(f'{name}: no move history')
        else:
            if c['moves'][-1][1] != c.get('column'):
                errs.append(f'{name}: last move {c["moves"][-1][1]!r} differs from column {c.get("column")!r}')
            dates = [d for d, _ in c['moves']]
            if dates != sorted(dates):
                errs.append(f'{name}: moves out of date order')
            for d, col in c['moves']:
                if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', d) or col not in COLUMNS:
                    errs.append(f'{name}: bad move {d} {col}')
            if c.get('created') and dates and c['created'] > dates[0]:
                errs.append(f'{name}: created after its first move')
    for who, lim in WIP_IN_PROGRESS.items():
        n = sum(1 for c in cards if c.get('assignee') == who and c.get('column') == 'in-progress')
        if n > lim:
            errs.append(f'WIP: {who} has {n} cards in progress (limit {lim})')
    errs += limit_findings(cards)[0]
    return errs

def hard_overrides(day):
    """The owner's hard-limit overrides in force on `day`: {(team, limit): value}. Only entries with by 'owner', his words
    and an end date on or after `day` count."""
    import json
    try:
        rows = json.load(open(OVERRIDES))
    except (OSError, ValueError):
        return {}
    return {(r.get('team', 'board'), r['limit']): r['value'] for r in rows
            if r.get('by') == 'owner' and str(r.get('words', '')).strip() and r.get('until', '') >= day and r.get('limit') in LIMITS}

def soft_overrides(card, limit, day):
    """A lead's soft override on the card for `limit`, dated within the last 7 days: 'who on date: reason', or None."""
    d0 = (dt.date.fromisoformat(day) - dt.timedelta(days=7)).isoformat()
    for m in re.finditer(r'^- (\d{4}-\d{2}-\d{2}) ([^:\n]+): soft override ([\w-]+): (.+)$', card['body'], re.M):
        if m.group(3) == limit and m.group(1) >= d0:
            return f'{m.group(2)} on {m.group(1)}: {m.group(4)}'
    return None

def limit_findings(cards, day=None):
    """(errors, warnings) for the flow limits on `day`: hard limits are errors (check fails), soft limits warnings."""
    day = day or today()
    D = dt.date.fromisoformat
    age = lambda c: (D(day) - D(c['moves'][-1][0])).days
    hov = hard_overrides(day)
    errs, warns = [], []
    def judge(scope, limit, n, ids, group, what):
        soft, hard = LIMITS[limit]
        hard = hov.get((scope, limit), hard)
        if hard is not None and n > hard:
            errs.append(f'LIMIT (hard): {what} {n} over {hard}: {", ".join(ids)}')
        elif n > soft:
            ov = next((o for c in group if (o := soft_overrides(c, limit, day))), None)
            warns.append(f'LIMIT (soft): {what} {n} over {soft}: {", ".join(ids)}' + (f' [soft override, {ov}]' if ov else ''))
    live = [c for c in cards if c.get('assignee') != 'owner' and c['moves']]
    for team, who in TEAMS.items():
        mine = [c for c in live if c.get('assignee') in who]
        rv = [c for c in mine if c.get('column') == 'review']
        fl = [c for c in mine if c.get('column') in ('in-progress', 'review')]
        judge(team, 'flow', len(fl), [c['id'] for c in fl], fl, f'team {team} In progress + Review')
        judge(team, 'review', len(rv), [c['id'] for c in rv], rv, f'team {team} Review')
        soft, hard = LIMITS['review-age']
        hard = hov.get((team, 'review-age'), hard)
        for c in rv:
            a = age(c)
            if a > hard:
                over = (D(c['moves'][-1][0]) + dt.timedelta(days=hard + 1)).isoformat()
                started = [x['id'] for x in mine if x.get('column') == 'in-progress' and x['moves'][-1][0] >= over]
                (errs if started else warns).append(
                    f'LIMIT (hard): {c["id"]} in Review {a} days (over {hard})' + (f'; team {team} started {", ".join(started)} since {over}' if started else '; the team may start no new card until it moves'))
            elif a > soft:
                ov = soft_overrides(c, 'review-age', day)
                warns.append(f'LIMIT (soft): {c["id"]} in Review {a} days (over {soft})' + (f' [soft override, {ov}]' if ov else ''))
    fl = [c for c in live if c.get('column') in ('in-progress', 'review')]
    judge('board', 'board', len(fl), [c['id'] for c in fl], fl, 'board In progress + Review')
    vf = [c for c in live if c.get('column') == 'verify']
    if len(vf) > LIMITS['verify'][0] or any(age(c) > VERIFY_AGE_SOFT for c in vf):
        warns.append(f'LIMIT (soft): Verify holds {len(vf)} (soft {LIMITS["verify"][0]}), oldest {max(map(age, vf))} days (soft {VERIFY_AGE_SOFT}): lead sends the owner one batched message: {", ".join(c["id"] for c in vf)}')
    return errs, warns

def age_warnings(cards, day=None):
    """The soft-limit warnings (kept under this name for the page and check)."""
    return limit_findings(cards, day)[1]

def rolling_little(cards, end, start='2026-10-02', win=14):
    """Daily, over the trailing `win` days (owner, 2026-12-13/14: the two-week flow as a chart, rolling Little's law the
    main metric): mean end-of-day WIP (In progress + Review + Verify), throughput (cards finished through In progress per
    day), Little's-law cycle time WIP / throughput, and the measured mean cycle time of the cards finished in the window."""
    import statistics as st
    D = dt.date.fromisoformat
    dc = daily_counts(cards, end)
    fin = [(c['moves'][-1][0], (D(c['moves'][-1][0]) - D(min(ip))).days) for c in cards
           if c['column'] == 'done' and (ip := [d for d, col in c['moves'] if col == 'in-progress'])]
    out = []
    d = D(start) + dt.timedelta(days=win - 1)
    while d <= D(end):
        lo = (d - dt.timedelta(days=win - 1)).isoformat(); hi = d.isoformat()
        days = [x for x in dc if lo <= x <= hi]
        if days:
            wip = st.mean(sum(dc[x][c] for c in ('in-progress', 'review', 'verify')) for x in days)
            ct = [t for x, t in fin if lo <= x <= hi]
            th = len(ct) / len(days)
            out.append({'day': hi, 'wip': wip, 'th': th, 'little': wip / th if th else None, 'ct': st.mean(ct) if ct else None})
        d += dt.timedelta(days=1)
    return out

def little_svg(rows, title, themed=True):
    """Little's law, rolling 14 days, as three stacked panels on one time axis (owner, 2026-12-15: track lambda, WIP and
    CT): throughput lambda (cards done per day), WIP (mean end-of-day In progress + Review + Verify), and cycle time
    (measured mean, bold; Little's law WIP / lambda, dashed). One y-axis per panel, each in its own unit."""
    W, ml, mr, mt, ph, gap, mb = 760, 48, 150, 52, 110, 30, 30
    H = mt + 3 * ph + 2 * gap + mb
    pw = W - ml - mr
    SURFACE, INK, INK2, GRID = ('var(--surface)', 'var(--ink)', 'var(--ink2)', 'var(--grid)')
    n = len(rows)
    x = lambda i: ml + (pw * i / (n - 1) if n > 1 else pw / 2)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" style="width:100%;height:auto;display:block" '
         f'font-family="-apple-system,Segoe UI,Roboto,sans-serif" role="img" aria-label="{title}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         f'<text x="{ml}" y="20" font-size="15" font-weight="600" fill="{INK}">{title}</text>']
    panels = [('Throughput λ (cards/day)', [('th', 'λ', 'var(--c-done)', 2.5, '', '{:.2f}')]),
              ('WIP (cards)', [('wip', 'WIP', 'var(--c-review)', 2.5, '', '{:.1f}')]),
              ('Cycle time (days)', [('ct', 'Measured', 'var(--c-in-progress)', 2.5, '', '{:.1f}'),
                                     ('little', "Little's law", INK2, 1.5, ' stroke-dasharray="4 3"', '{:.1f}')])]
    for p, (label, series) in enumerate(panels):
        top = mt + p * (ph + gap)
        vals = [r[k] for k, *_ in series for r in rows if r[k] is not None] or [1]
        vmax = max(vals)
        step = next(s for s in (0.25, 0.5, 1, 2, 5, 10, 20, 50) if vmax / s <= 4)
        ymax = max(step, -(-vmax // step) * step)
        y = lambda v, top=top, ymax=ymax: top + ph - ph * v / ymax
        o.append(f'<text x="{ml}" y="{top - 6}" font-size="11.5" font-weight="600" fill="{INK2}">{label}</text>')
        v = 0
        while v <= ymax + 1e-9:
            o.append(f'<line x1="{ml}" x2="{ml + pw}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
            o.append(f'<text x="{ml - 8}" y="{y(v) + 4:.1f}" font-size="11" fill="{INK2}" text-anchor="end">{v:g}</text>')
            v += step
        labs = []
        for key, name, col, w, dash, fmt in series:
            pts = [(x(i), y(r[key])) for i, r in enumerate(rows) if r[key] is not None]
            if not pts:
                continue
            o.append(f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round"{dash}/>')
            last = next(r for r in reversed(rows) if r[key] is not None)
            labs.append([pts[-1][1], col, f'{name} {fmt.format(last[key])}'])
        labs.sort()
        for i in range(1, len(labs)):
            if labs[i][0] - labs[i - 1][0] < 14:
                labs[i][0] = labs[i - 1][0] + 14
        for ly, col, txt in labs:
            o.append(f'<rect x="{ml + pw + 10}" y="{ly - 3:.1f}" width="10" height="3" fill="{col}"/>')
            o.append(f'<text x="{ml + pw + 25}" y="{ly + 2:.1f}" font-size="11.5" fill="{INK}">{txt}</text>')
    base = mt + 3 * ph + 2 * gap
    for i, r in enumerate(rows):
        if i == n - 1 or (i % 7 == 0 and n - 1 - i >= 4):
            o.append(f'<text x="{x(i):.1f}" y="{base + 18}" font-size="11" fill="{INK2}" text-anchor="middle">{r["day"][5:]}</text>')
    bw = pw / max(1, n - 1)
    f = lambda v, fm: fm.format(v) if v is not None else '-'
    for i, r in enumerate(rows):   # hover strips through all three panels
        tip = (f'{r["day"]}: λ {r["th"]:.2f}/day, WIP {r["wip"]:.1f}, Little {f(r["little"], "{:.1f}")} d, '
               f'measured {f(r["ct"], "{:.1f}")} d')
        o.append(f'<rect x="{x(i) - bw / 2:.1f}" y="{mt}" width="{bw:.1f}" height="{base - mt}" fill="transparent"><title>{tip}</title></rect>')
    o.append('</svg>')
    return '\n'.join(o)

def biweekly(cards, end, start='2026-10-02'):
    """Two-week flow since tracking began (owner, 2026-12-13): mean end-of-day WIP (In progress + Review + Verify), cards
    finished (through In progress), throughput, cycle time (first In progress to Done, whole days) median and mean, and
    Little's-law cycle time (WIP / throughput)."""
    import statistics as st
    dc = daily_counts(cards, end)
    D = dt.date.fromisoformat
    fin = [(c['moves'][-1][0], (D(c['moves'][-1][0]) - D(min(ip))).days) for c in cards
           if c['column'] == 'done' and (ip := [d for d, col in c['moves'] if col == 'in-progress'])]
    out, s = [], D(start)
    while s <= D(end):
        e = min(s + dt.timedelta(days=13), D(end))
        days = [d for d in dc if s.isoformat() <= d <= e.isoformat()]
        if days:
            wip = st.mean(sum(dc[d][x] for x in ('in-progress', 'review', 'verify')) for d in days)
            ct = [t for d, t in fin if s.isoformat() <= d <= e.isoformat()]
            th = len(ct) / len(days)
            out.append({'from': s.isoformat(), 'to': e.isoformat(), 'days': len(days), 'wip': round(wip, 1), 'done': len(ct),
                        'th': round(th, 2), 'ct_med': st.median(ct) if ct else None, 'ct_mean': round(st.mean(ct), 1) if ct else None,
                        'little': round(wip / th, 1) if th else None})
        s = e + dt.timedelta(days=1)
    return out

def conflict_markers():
    """the generated board and the report list when they still hold git conflict markers (a merge committed unresolved)"""
    import re
    here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
    paths = [os.path.join(here, 'BOARD.md'), os.path.join(root, 'switch-matrix', 'analysis', 'reports.json')]   # cards: problems()
    pat = re.compile(r'^(<{7}|={7}|>{7})( |$)', re.M)
    return [os.path.relpath(f, root) for f in paths if os.path.exists(f) and pat.search(open(f, encoding='utf-8').read())]

def untracked_evidence(cards):
    """A log, result or record a card cites by path must be committed (K-385, ebdlead 2026-10-27: 114 cited logs were never
    committed because .gitignore ignores *.log). Checks only files present in this checkout: a cited path that exists on disk
    but is not tracked by git is an error."""
    import subprocess
    try:
        tracked = set(subprocess.run(['git', 'ls-files'], cwd=os.path.join(ROOT, '..'), capture_output=True, text=True,
                                     check=True).stdout.split('\n'))
    except Exception:
        return []
    top = os.path.normpath(os.path.join(ROOT, '..'))
    out, seen = [], set()
    pat = re.compile(r'(?<![\w/.-])((?:ebd|switch-matrix|qa|style|tools|kanban|rf-chain)/[\w./-]+\.(?:log|json|txt|csv|jsonl))')
    for c in cards:
        try:
            body = open(c['path'], encoding='utf8').read()
        except OSError:
            continue
        for m in pat.finditer(body):
            rel = m.group(1).rstrip('.')
            if rel in seen:
                continue
            seen.add(rel)
            if os.path.isfile(os.path.join(top, rel)) and rel not in tracked:
                out.append(f'{c["id"]}: cites {rel}, which exists here but is not committed (git add -f, or move it out of an ignored name)')
    return out

RULE_PATHS = ['CLAUDE.md', '.claude', 'kanban/kanban.py', 'tools', 'style/STYLE_GUIDE.md']
RULE_EXCLUDE = ['tools/artifacts.json']   # a registry of each branch's live Artifacts (vdac lists its own pages), checked by check_links, not a rule
OLD_BRANCHES = {'add-switch-matrix-1p10a': 'switch', 'claude/ebd-analysis': 'ebd', 'claude/admiring-volta-1vug31': 'vdac'}

def rules_drift():
    """K-452 (owner, 2026-11-07): the process files have one source, origin/switch. On any other branch, list the ones whose
    copy here differs from it (as of the last fetch), and flag a checkout still on an old branch name."""
    out = []
    branch = git_out('rev-parse', '--abbrev-ref', 'HEAD') or ''
    if branch in OLD_BRANCHES:
        out.append(f'on branch {branch}, renamed 2026-11-08 (K-452): git fetch origin && git checkout -B {OLD_BRANCHES[branch]} origin/{OLD_BRANCHES[branch]}')
    if branch in ('switch', 'board') or not git_out('rev-parse', '--verify', '-q', 'origin/switch'):
        return out
    diff = git_out('diff', '--name-only', 'origin/switch', '--', *[':/' + q for q in RULE_PATHS], *[':(top,exclude)' + q for q in RULE_EXCLUDE])
    if diff:
        files = diff.split()
        out.append(f'{len(files)} process file(s) differ from origin/switch (merge origin/switch here; CLAUDE.md "Branches"): '
                   + ', '.join(files[:8]) + (' ...' if len(files) > 8 else ''))
    return out

def cmd_check(a):
    cards = load()
    errs = problems(cards) + [f'{f}: unresolved git conflict markers' for f in conflict_markers()]
    errs += joined_cards()
    errs += untracked_evidence(cards)
    drift = rules_drift()
    if getattr(a, 'release', False):
        errs += drift
    else:
        for w in drift:
            print('WARN', w)
    for w in age_warnings(cards):
        print('WARN', w)
    for e in errs:
        print('ERROR', e)
    print(f'{len(cards)} cards, {len(errs)} problem{"s" if len(errs) != 1 else ""}')
    sys.exit(1 if errs else 0)

def board_md(cards, archived=0, days=7):
    cut = (dt.date.fromisoformat(today()) - dt.timedelta(days=days)).isoformat()
    cards = [x for x in cards if x['column'] != 'done' or x['moves'][-1][0] >= cut]
    by = {c: [x for x in cards if x['column'] == c] for c in COLUMNS}
    blocked = [x for x in cards if x.get('blocked') and x['column'] != 'done']
    L = ['# Kanban board', '',
         '_Generated by `python3 kanban/kanban.py board` from `kanban/cards/`. Do not edit by hand._', '',
         '| ' + ' | '.join(LABEL[c] for c in COLUMNS) + ' |', '|' + '---|' * len(COLUMNS),
         '| ' + ' | '.join(str(len(by[c])) for c in COLUMNS) + ' |', '',
         f'Done lists the last {days} days only; {archived} older Done cards are in `kanban/archive/` (`kanban.py archive`).', '']
    wip = lambda ws: ', '.join(f'{w} {sum(1 for x in by["in-progress"] if x["assignee"] == w)}/{WIP_IN_PROGRESS[w]}' for w in ws)
    L += [f'In progress against WIP limits. {wip(["lead", "dev", "qa"])}.', '']   # guitararcade: our roles
    L += ['Live: ' + ' · '.join(f'[{n}]({u})' for n, u in LIVE), '']   # guitararcade: owner 2026-12-20, the GitHub Pages links on the board
    if blocked:
        L += ['## Waiting on someone', '']
        L += [f'- **{x["id"]}** {x["title"]} ({LABEL[x["column"]]}): {x["blocked"]}' for x in blocked]
        L += ['']
    for c in COLUMNS:
        L += [f'## {LABEL[c]} ({len(by[c])})', '']
        if not by[c]:
            L += ['_None._', '']
            continue
        L += ['| Card | Title | Assignee | Type | Release | Since |', '|---|---|---|---|---|---|']
        for x in sorted(by[c], key=lambda x: x['id']):
            flag = ' ⏸' if x.get('blocked') else ''
            L.append(f'| [{x["id"]}](cards/{x["id"]}.md){flag} | {x["title"]} | {x["assignee"]} | {x["type"]} | '
                     f'{x["release"]} | {x["moves"][-1][0]} |')
        L += ['']
    return '\n'.join(L)

def cmd_board(a):
    cards = load(archived=False)
    errs = problems(load())
    if errs:
        sys.exit('fix these first:\n' + '\n'.join(errs))
    n_arch = len(load()) - len(cards)
    open(os.path.join(ROOT, 'BOARD.md'), 'w', encoding='utf-8').write(board_md(cards, n_arch))
    print('wrote kanban/BOARD.md')

def joined_cards():
    """A card file holding more than one card (two title: or type: lines in its header area), the mark of a merge that
    resolved a card-number collision by joining both sides (K-240/K-242, 2026-10-20)."""
    import re
    out = []
    for d, f in sorted((d, f) for d in (CARDS, ARCHIVE) if os.path.isdir(d) for f in os.listdir(d)):
        if not f.endswith('.md'): continue
        t = open(os.path.join(d, f), encoding='utf-8').read()
        for key in ('title', 'type', 'assignee', 'column'):
            if len(re.findall(rf'^{key}: ', t, re.M)) > 1:
                out.append(f'{f}: more than one "{key}:" line - two cards joined in one file (a card-number collision?)'); break
    return out

def branch_card_ids():
    """Card ids on every remote branch (after a fetch), so a card made here never takes an id an unmerged branch already
    uses (K-095: K-091 and K-093 collided with cards on the EBD branch)."""
    import re
    git_out('fetch', '-q', 'origin')
    ids = set()
    for ref in git_out('for-each-ref', '--format=%(refname)', 'refs/remotes/origin').split():
        for f in git_out('ls-tree', '-r', '--name-only', '--full-tree', ref, 'kanban/cards', 'kanban/archive').split():
            m = re.search(r'K-(\d+)\.md$', f)
            if m: ids.add(int(m.group(1)))
    return ids

def next_id(cards):
    n = max([int(c['id'][2:]) for c in cards] + list(branch_card_ids()) + [0]) + 1
    return f'K-{n:03d}'

def cmd_new(a):
    cards = load()
    cid = next_id(cards)
    col = a.column or 'backlog'
    card = {'path': os.path.join(CARDS, cid + '.md'), 'id': cid, 'title': a.title, 'type': a.type,
            'assignee': a.assignee, 'column': col, 'release': a.release or '-', 'created': today(),
            'moves': [(today(), col)],
            'body': '## Goal\n\n## Done when\n\n## Notes\n'}
    errs = problems(cards + [card])
    if errs:
        sys.exit('\n'.join(errs))
    write(card)
    print(f'created {cid} in {col}')

def cmd_move(a):
    cards = load()
    c = find(cards, a.id)
    if a.column not in COLUMNS:
        sys.exit(f'column must be one of {COLUMNS}')
    if c['column'] == a.column:                    # K-187 (ebd, 2026-10-18): a same-column move appended a duplicate line
        print(f'{a.id} is already in {a.column}; nothing moved'); return
    c['column'] = a.column
    c['moves'].append((max(today(), c['moves'][-1][0]) if c['moves'] else today(), a.column))   # never before the last move, as apply
    errs = problems(cards)
    if errs:
        sys.exit('refused:\n' + '\n'.join(errs))
    write(c)
    print(f'{a.id} -> {a.column}')

def cmd_block(a):
    cards = load(); c = find(cards, a.id)
    c['blocked'] = a.reason.replace('\n', ' ')
    if a.recommend:
        c['recommend'] = a.recommend.replace('\n', ' ')
    write(c); print(f'{a.id} blocked: {c["blocked"]}' + (f' (recommend: {c["recommend"]})' if a.recommend else ''))

def cmd_unblock(a):
    cards = load(); c = find(cards, a.id)
    c.pop('blocked', None); c.pop('recommend', None); write(c); print(f'{a.id} unblocked')

def cmd_mine(a):
    for c in load(archived=False):
        if c['assignee'] == a.role and c['column'] != 'done':
            t = c['title'] if len(c['title']) <= 100 else c['title'][:99] + '…'
            print(f'{c["id"]} [{c["column"]}] {t}' + (f' | blocked: {c["blocked"]}' if c.get('blocked') else ''))

def cmd_summary(a):
    cards = load(archived=False)
    for col in COLUMNS[:-1]:
        cs = [c for c in cards if c['column'] == col]
        print(f'## {LABEL[col]} ({len(cs)})')
        for c in cs:
            t = c['title'] if len(c['title']) <= 100 else c['title'][:99] + '…'
            print(f'{c["id"]} {c["assignee"]}: {t}' + (' [blocked]' if c.get('blocked') else ''))

def cmd_archive(a):
    """move Done cards whose last move is older than --days into kanban/archive/ (same file names; use git mv-friendly rename)"""
    cut = (dt.date.fromisoformat(today()) - dt.timedelta(days=a.days)).isoformat()
    old = [c for c in load(archived=False) if c['column'] == 'done' and c['moves'][-1][0] < cut]
    os.makedirs(ARCHIVE, exist_ok=True)
    for c in old:
        os.rename(c['path'], os.path.join(ARCHIVE, os.path.basename(c['path'])))
    print(f'archived {len(old)} Done cards older than {a.days} days (last move before {cut})')

# ---- cumulative flow diagram ---------------------------------------------------------------------
# A true cumulative flow diagram (owner, 2026-10-22): each line is the number of cards that have ever reached that state or a
# later one, from the cards' move history, so no line can fall; the gap between two lines read left to right is the time
# between those states (cycle time). The earliest state's line is the highest, so the bands read in work order from the top:
# Up next, In progress, Review, Verify, Done (Done at the bottom). Backlog is not drawn. Colours are
# six of the dataviz reference palette's categorical slots, assigned in that stack order as blue, orange, violet,
# aqua, yellow, magenta: the order that passes the palette validator in light and dark mode (violet beside blue
# fails in dark). Three sit below 3:1 contrast on the light surface, so every band is labelled directly and the
# report carries the counts as a table.
STACK = ['done', 'verify', 'review', 'in-progress', 'ready']   # bottom to top: a true CFD; no Backlog (owner, 2026-10-22)
# K-061 (owner, 2026-10-09: "yes follow"): the owners' shared nightly format (QG docs/REPORT_FORMAT.md section 5) fixes
# five colours, the same every day; Review, our extra column, keeps its own band between Verify and In progress.
COLOR = {'done': '#2a78d6', 'verify': '#8a55b8', 'review': '#c2407e', 'in-progress': '#eb6834', 'ready': '#1baf7a',
         'backlog': '#eda100'}
DARK_COLOR = {'done': '#3987e5', 'verify': '#a77fd0', 'review': '#e06aa0', 'in-progress': '#f08452', 'ready': '#2fc791',
              'backlog': '#f2b733'}
SURFACE, INK, INK2, GRID = '#fcfcfb', '#0b0b0b', '#52514e', '#e4e3df'

def daily_counts(cards, end=None):
    """{date: {column: count}} for every day from the first recorded move to `end` (state at end of day)."""
    dates = [d for c in cards for d, _ in c['moves']]
    if not dates:
        return {}
    d0 = dt.date.fromisoformat(min(dates))
    d1 = dt.date.fromisoformat(end or today())
    out = {}
    day = d0
    while day <= d1:
        k = day.isoformat()
        cnt = {c: 0 for c in COLUMNS}
        for card in cards:
            state = None
            for d, col in card['moves']:
                if d <= k:
                    state = col
            if state:
                cnt[state] += 1
        out[k] = cnt
        day += dt.timedelta(days=1)
    return out

def cum_counts(cards, days):
    """{date: {column: band}} for a true CFD: per card, the furthest state reached by the end of each day (moves back do not
    undo an arrival); A_X = cards that reached X or a later state; band X = A_X - A_(next state); Backlog not counted."""
    order = {c: i for i, c in enumerate(COLUMNS)}
    flow = [c for c in COLUMNS if c != 'backlog']
    out = {}
    for d in days:
        far = []
        for card in cards:
            m = max((order[col] for dd, col in card['moves'] if dd <= d), default=-1)
            if m >= order['ready']:
                far.append(m)
        A = {c: sum(1 for m in far if m >= order[c]) for c in flow}
        out[d] = {c: A[c] - (A[flow[i + 1]] if i + 1 < len(flow) else 0) for i, c in enumerate(flow)}
        out[d]['backlog'] = 0
    return out

def cum_all(cards, end=None):
    """cum_counts for every day from the first move to `end`."""
    dates = [d for c in cards for d, _ in c['moves']]
    if not dates:
        return {}
    d0, d1 = dt.date.fromisoformat(min(dates)), dt.date.fromisoformat(end or today())
    return cum_counts(cards, [(d0 + dt.timedelta(days=i)).isoformat() for i in range((d1 - d0).days + 1)])

def state_on(card, d):
    """The card's column at the end of day d (None before its first move)."""
    s = None
    for dd, col in card['moves']:
        if dd <= d:
            s = col
    return s

def cum_month(cards, day):
    """Month to date, reset on the 1st (owner, 2026-10-22): cards already Done at the end of the previous month are left
    out, the rest count from the furthest state each has reached, so the Done line starts at 0 each month and no line falls
    within the month."""
    return cum_window(cards, day[:8] + '01', day)

def cum_window(cards, start, day):
    """The same count from `start` to `day`: cards already Done at the end of the day before `start` are left out, so the
    lines count cards in play in the window (N cards), not all cards ever made (owner, 2026-12-13, K-392)."""
    m0 = dt.date.fromisoformat(start)
    prev = (m0 - dt.timedelta(days=1)).isoformat()
    keep = [c for c in cards if state_on(c, prev) != 'done']
    n = (dt.date.fromisoformat(day) - m0).days + 1
    return cum_counts(keep, [(m0 + dt.timedelta(days=i)).isoformat() for i in range(n)])

FLOW = ['ready', 'in-progress', 'review', 'verify']

def move_times(cards):
    """{card id: [UTC datetime or None, one per move line]}: when each move line was committed, from the git history of
    kanban/cards (the first commit that added that line; the k-th copy of a line gets the k-th addition). Cached in
    kanban/.move_times.json and updated from the last commit read. None where git has no record."""
    import json
    cache_f = os.path.join(ROOT, '.move_times.json')
    try:
        cache = json.load(open(cache_f))
    except (OSError, ValueError):
        cache = {'head': None, 'adds': {}}
    head = git_out('rev-parse', 'HEAD')
    if head and head != cache['head']:
        rng = [f"{cache['head']}..HEAD"] if cache['head'] and git_out('merge-base', '--is-ancestor', cache['head'], 'HEAD') == '' \
            and git_out('cat-file', '-t', cache['head']) == 'commit' else []
        if not rng:
            cache['adds'] = {}
        log = git_out('log', '--reverse', '--format=@@%cI', '-p', '-U0', *rng, '--', ':/kanban/cards/')
        t, f = None, None
        for line in log.splitlines():
            if line.startswith('@@20'):
                t = line[2:]
            elif line.startswith('+++ '):
                m = re.search(r'(K-\d+)\.md$', line)
                f = m.group(1) if m else None
            elif line.startswith('+move:') and f and t:
                cache['adds'].setdefault(f, []).append([line[1:].strip(), t])
        cache['head'] = head
        try:
            json.dump(cache, open(cache_f, 'w'))
        except OSError:
            pass
    out = {}
    for c in cards:
        adds, used, ts = cache['adds'].get(c['id'], []), set(), []
        for d, col in c['moves']:
            txt = f'move: {d} {col}'
            k = next((i for i, (a, _) in enumerate(adds) if a == txt and i not in used), None)
            if k is None:
                ts.append(None)
            else:
                used.add(k)
                ts.append(dt.datetime.fromisoformat(adds[k][1]))
        out[c['id']] = ts
    return out

def visit_days(d0, d1, t0=None, t1=None):
    """Cycle time of one visit in whole days, at least 1 (owner, 2026-10-22: one unit of tracked time; same day or under 24 h
    is 1 day): the hours between the commits that recorded the two moves, rounded up; from the dates when a time is missing."""
    import math
    if t0 and t1 and t1 >= t0:
        return max(1, math.ceil((t1 - t0).total_seconds() / 86400))
    return max(1, (dt.date.fromisoformat(d1) - dt.date.fromisoformat(d0)).days)

def month_metrics(cards, end):
    """{month: {state: {'wip': mean end-of-day count over the month's days to `end`, 'ct': mean days in the state over the
    visits that ended in the month (each visit_days: whole days, at least 1), 'n': those visits}}}; visits still open are not
    in 'ct'."""
    dc = daily_counts(cards, end)
    times = move_times(cards)
    out = {}
    for m in sorted({d[:7] for d in dc}):
        days = [d for d in dc if d.startswith(m)]
        out[m] = {c: {'wip': sum(dc[d][c] for d in days) / len(days), 'ct': None, 'n': 0, 'sum': 0, 'timed': 0} for c in FLOW}
    for card in cards:
        mv, ts = card['moves'], times.get(card['id'], [None] * len(card['moves']))
        for i, ((d0, col), (d1, _)) in enumerate(zip(mv, mv[1:])):
            if col in FLOW and d1 <= (end or today()) and d1[:7] in out:
                r = out[d1[:7]][col]
                r['n'] += 1
                r['sum'] += visit_days(d0, d1, ts[i], ts[i + 1])
                r['timed'] += bool(ts[i] and ts[i + 1])
    for m in out:
        for c in FLOW:
            r = out[m][c]
            r['ct'] = r['sum'] / r['n'] if r['n'] else None
    return out

def metrics_svg(metrics, title, themed=False, labels=None):
    """Two panels of grouped bars, one group per month, one bar per state: mean cycle time (days) and mean WIP (cards)."""
    labels = labels or LABEL
    W, H, mt, mb = 760, 310, 80, 40
    SURFACE, INK, INK2, GRID = (('var(--surface)', 'var(--ink)', 'var(--ink2)', 'var(--grid)') if themed
                                else (globals()['SURFACE'], globals()['INK'], globals()['INK2'], globals()['GRID']))
    COLOR = {c: f'var(--c-{c})' for c in COLUMNS} if themed else globals()['COLOR']
    esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;')
    months = list(metrics)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
         + ('style="width:100%;height:auto;display:block" ' if themed else f'width="{W}" height="{H}" ') +
         f'font-family="-apple-system,Segoe UI,Roboto,sans-serif" role="img" aria-label="{esc(title)}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         f'<text x="48" y="24" font-size="15" font-weight="600" fill="{INK}">{esc(title)}</text>']
    lx = 48
    for c in FLOW:
        o.append(f'<rect x="{lx}" y="36" width="10" height="10" rx="2" fill="{COLOR[c]}"/>'
                 f'<text x="{lx + 15}" y="45" font-size="11.5" fill="{INK}">{labels[c]}</text>')
        lx += 30 + 7 * len(labels[c])
    ph = H - mt - mb
    for p, (key, name, fmt) in enumerate((('ct', 'Mean cycle time per state (days)', '{:.1f}'),
                                          ('wip', 'Mean WIP per state (cards)', '{:.1f}'))):
        x0, pw = 48 + p * 370, 320
        vals = [metrics[m][c][key] for m in months for c in FLOW if metrics[m][c][key] is not None]
        top = max(vals + [1])
        step = next(s for s in (0.5, 1, 2, 5, 10, 20, 50) if top / s <= 6)
        ymax = -(-top // step) * step
        y = lambda v: mt + ph - ph * v / ymax
        o.append(f'<text x="{x0}" y="{mt - 6}" font-size="12" font-weight="600" fill="{INK2}">{name}</text>')
        v = 0
        while v <= ymax + 1e-9:
            o.append(f'<line x1="{x0}" x2="{x0 + pw}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{GRID}"/>'
                     f'<text x="{x0 - 6}" y="{y(v) + 4:.1f}" font-size="11" fill="{INK2}" text-anchor="end">{v:g}</text>')
            v += step
        gw = pw / max(1, len(months))
        bw = min(28, (gw - 16) / len(FLOW))
        for i, m in enumerate(months):
            gx = x0 + i * gw + (gw - bw * len(FLOW)) / 2
            for j, c in enumerate(FLOW):
                r = metrics[m][c]
                val = r[key]
                bx = gx + j * bw
                if val is None:
                    o.append(f'<text x="{bx + bw / 2:.1f}" y="{y(0) - 4:.1f}" font-size="10" fill="{INK2}" text-anchor="middle">n/a</text>')
                    continue
                tip = f'{labels[c]}, {m}: {fmt.format(val)}' + (f' over {r["n"]} visits' if key == 'ct' else '')
                o.append(f'<rect x="{bx + 1:.1f}" y="{y(val):.1f}" width="{bw - 2:.1f}" height="{y(0) - y(val):.1f}" fill="{COLOR[c]}">'
                         f'<title>{esc(tip)}</title></rect>'
                         f'<text x="{bx + bw / 2:.1f}" y="{y(val) - 4:.1f}" font-size="10.5" fill="{INK}" text-anchor="middle">{fmt.format(val)}</text>')
            o.append(f'<text x="{x0 + i * gw + gw / 2:.1f}" y="{mt + ph + 18}" font-size="11" fill="{INK2}" text-anchor="middle">{m}</text>')
    o.append('</svg>')
    return '\n'.join(o)

AGE_BINS = [(0, 2, '0-2 d'), (3, 6, '3-6 d'), (7, 13, '7-13 d'), (14, 20, '14-20 d'), (21, 27, '21-27 d'), (28, None, '28 d and up')]
AGE_COLS = ['backlog', 'ready', 'in-progress', 'review', 'verify']

def card_age(c, day):
    """Whole days from the card's `created` date to `day` (owner, 2026-10-28, K-392: how old the open cards are)."""
    return (dt.date.fromisoformat(day) - dt.date.fromisoformat(c['created'])).days

def last_activity(c, day=None):
    """The card's last dated activity: its last move or its latest dated note ("- YYYY-MM-DD ..."), on or before day."""
    ds = [d for d, _ in c['moves']] + re.findall(r'(?m)^- (\d{4}-\d\d-\d\d)\b', c['body'])
    ds = [d for d in ds if day is None or d <= day]
    return max(ds) if ds else c['created']

def accepted_on(c, day=None):
    """The date the card left Backlog: its first move to any other column (a card created outside Backlog: its first move)."""
    ds = [d for d, col in c['moves'] if col != 'backlog' and (day is None or d <= day)]
    return min(ds) if ds else c['moves'][0][0]

def age_scatter_svg(cards, day, themed=False, labels=None):
    """Accepted open cards (out of Backlog, not Done; owner, 2026-11-01: "Backlog is stuff we may do, but we haven't accepted")
    as dots: x the date the card left Backlog, y the days since the last activity (a move or a dated note). Old cards sit
    left, abandoned ones high. Fill by column; a red ring when it waits on the owner, purple on anyone
    else (owner, 2026-11-01, K-399). Dots idle 7 days or more carry their ID."""
    labels = labels or LABEL
    W, H, ml, mr, mt, mb = 760, 340, 48, 20, 70, 44
    pw, ph = W - ml - mr, H - mt - mb
    SURFACE, INK, INK2, GRID = (('var(--surface)', 'var(--ink)', 'var(--ink2)', 'var(--grid)') if themed
                                else (globals()['SURFACE'], globals()['INK'], globals()['INK2'], globals()['GRID']))
    COLOR = {c: f'var(--c-{c})' for c in COLUMNS} if themed else globals()['COLOR']
    RED, PURPLE = ('var(--blk-owner)', 'var(--blk-other)') if themed else ('#b3261e', '#6f42c1')
    esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
    D = dt.date.fromisoformat
    pts = []
    for c in cards:
        if c['column'] in ('done', 'backlog') or c['created'] > day:
            continue
        acc = accepted_on(c, day)
        idle = (D(day) - D(last_activity(c, day))).days
        b = c.get('blocked', '')
        mine = (b.lower().startswith('owner') or c['column'] == 'verify'
                or (c['assignee'] == 'owner' and c['column'] in ('ready', 'in-progress')))   # the board's needsMe rule
        ring = RED if mine else PURPLE if b else None
        pts.append((c, D(acc), idle, ring))
    acc_of = {p[0]['id']: p[1].isoformat() for p in pts}
    d0 = min([p[1] for p in pts] + [D(day)]); span = max(1, (D(day) - d0).days)
    top = max([p[2] for p in pts] + [7])
    step = next(s for s in (2, 5, 7, 10, 14, 20, 30) if top / s <= 6)
    ymax = -(-top // step) * step
    x = lambda d: ml + pw * (d - d0).days / span
    y = lambda v: mt + ph - ph * v / ymax
    title = f'Accepted cards: days idle against date accepted, {len(pts)} cards, to {day}'
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
         + ('style="width:100%;height:auto;display:block" ' if themed else f'width="{W}" height="{H}" ') +
         f'font-family="-apple-system,Segoe UI,Roboto,sans-serif" role="img" aria-label="{esc(title)}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         f'<text x="{ml}" y="24" font-size="15" font-weight="600" fill="{INK}">{esc(title)}</text>']
    lx = ml
    for col in AGE_COLS[1:]:
        o.append(f'<circle cx="{lx + 5}" cy="41" r="5" fill="{COLOR[col]}"/><text x="{lx + 14}" y="45" font-size="11.5" fill="{INK}">{labels[col]}</text>')
        lx += 26 + 7 * len(labels[col])
    for ring, name in ((RED, 'waits on you'), (PURPLE, 'waits on someone else')):
        o.append(f'<circle cx="{lx + 5}" cy="41" r="5" fill="none" stroke="{ring}" stroke-width="2.5"/><text x="{lx + 14}" y="45" font-size="11.5" fill="{INK}">{name}</text>')
        lx += 26 + 7 * len(name)
    v = 0
    while v <= ymax + 1e-9:
        o.append(f'<line x1="{ml}" x2="{ml + pw}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{GRID}"/>'
                 f'<text x="{ml - 6}" y="{y(v) + 4:.1f}" font-size="11" fill="{INK2}" text-anchor="end">{v:g}</text>')
        v += step
    o.append(f'<line x1="{ml}" x2="{ml + pw}" y1="{y(7):.1f}" y2="{y(7):.1f}" stroke="{INK2}" stroke-dasharray="4 4"/>'
             f'<text x="{ml + pw}" y="{y(7) - 4:.1f}" font-size="10.5" fill="{INK2}" text-anchor="end">7 days without activity</text>')
    for k in range(0, span + 1, max(1, span // 6)):
        dd = d0 + dt.timedelta(days=k)
        o.append(f'<text x="{x(dd):.1f}" y="{mt + ph + 18}" font-size="11" fill="{INK2}" text-anchor="middle">{dd.isoformat()[5:]}</text>')
    o.append(f'<text x="{ml + pw / 2:.1f}" y="{H - 6}" font-size="11" fill="{INK2}" text-anchor="middle">date accepted (left Backlog)</text>')
    o.append(f'<text x="12" y="{mt + ph / 2:.1f}" font-size="11" fill="{INK2}" text-anchor="middle" transform="rotate(-90 12 {mt + ph / 2:.1f})">days idle</text>')
    seen = {}
    for c, cd, idle, ring in sorted(pts, key=lambda p: (p[2], p[0]['id'])):
        k = (cd, idle); j = seen.get(k, 0); seen[k] = j + 1
        cx, cy = x(cd) + (j % 5 - 2) * 4 * (j > 0), y(idle) - (j // 5) * 7
        tip = f'{c["id"]} {c["title"]} ({c["assignee"]}, {labels[c["column"]]}; accepted {acc_of[c["id"]]}, last activity {last_activity(c, day)}, {idle} d idle)' + (f'. Waiting: {c["blocked"]}' if c.get('blocked') else '')
        o.append(f'<g class="agedot" data-card="{c["id"]}" tabindex="0" role="link" aria-label="{esc(tip)}" style="cursor:pointer"><title>{esc(tip)}</title>'
                 f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="11" fill="transparent"/>'   # touch target
                 f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.5" fill="{COLOR[c["column"]]}"' + (f' stroke="{ring}" stroke-width="2.5"' if ring else f' stroke="{SURFACE}" stroke-width="1"') + '/></g>')
        if idle >= 7:
            o.append(f'<text x="{cx + 6:.1f}" y="{cy + 3.5:.1f}" font-size="9.5" fill="{INK2}">{c["id"][2:]}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def age_svg(cards, day, themed=False, labels=None):
    """Open cards (every column but Done) by age, one bar per age bin, stacked by column, count on each bar."""
    labels = labels or LABEL
    W, H, ml, mr, mt, mb = 760, 300, 48, 20, 70, 40
    pw, ph = W - ml - mr, H - mt - mb
    SURFACE, INK, INK2, GRID = (('var(--surface)', 'var(--ink)', 'var(--ink2)', 'var(--grid)') if themed
                                else (globals()['SURFACE'], globals()['INK'], globals()['INK2'], globals()['GRID']))
    COLOR = {c: f'var(--c-{c})' for c in COLUMNS} if themed else globals()['COLOR']
    esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;')
    open_ = [c for c in cards if c['column'] != 'done']
    inbin = lambda a, lo, hi: a >= lo and (hi is None or a <= hi)
    cnt = [{col: sum(1 for c in open_ if c['column'] == col and inbin(card_age(c, day), lo, hi)) for col in AGE_COLS}
           for lo, hi, _ in AGE_BINS]
    top = max([sum(b.values()) for b in cnt] + [1])
    step = next(s for s in (2, 5, 10, 20, 25, 50) if top / s <= 6)
    ymax = -(-top // step) * step
    y = lambda v: mt + ph - ph * v / ymax
    title = f'Open cards by age (days since created), {len(open_)} cards, to {day}'
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
         + ('style="width:100%;height:auto;display:block" ' if themed else f'width="{W}" height="{H}" ') +
         f'font-family="-apple-system,Segoe UI,Roboto,sans-serif" role="img" aria-label="{esc(title)}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         f'<text x="{ml}" y="24" font-size="15" font-weight="600" fill="{INK}">{esc(title)}</text>']
    lx = ml
    for c in AGE_COLS:
        o.append(f'<rect x="{lx}" y="36" width="10" height="10" rx="2" fill="{COLOR[c]}"/>'
                 f'<text x="{lx + 15}" y="45" font-size="11.5" fill="{INK}">{labels[c]}</text>')
        lx += 30 + 7 * len(labels[c])
    v = 0
    while v <= ymax + 1e-9:
        o.append(f'<line x1="{ml}" x2="{ml + pw}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{GRID}"/>'
                 f'<text x="{ml - 6}" y="{y(v) + 4:.1f}" font-size="11" fill="{INK2}" text-anchor="end">{v:g}</text>')
        v += step
    gw = pw / len(AGE_BINS); bw = min(70, gw - 24)
    for i, ((lo, hi, name), b) in enumerate(zip(AGE_BINS, cnt)):
        bx, acc = ml + i * gw + (gw - bw) / 2, 0
        for col in AGE_COLS:
            n = b[col]
            if not n:
                continue
            o.append(f'<rect x="{bx:.1f}" y="{y(acc + n):.1f}" width="{bw:.1f}" height="{y(acc) - y(acc + n):.1f}" fill="{COLOR[col]}"'
                     f' stroke="{SURFACE}" stroke-width="1"><title>{esc(f"{labels[col]}, {name}: {n}")}</title></rect>')
            acc += n
        o.append(f'<text x="{bx + bw / 2:.1f}" y="{y(acc) - 5:.1f}" font-size="11.5" font-weight="600" fill="{INK}" text-anchor="middle">{acc}</text>'
                 f'<text x="{bx + bw / 2:.1f}" y="{mt + ph + 18}" font-size="11" fill="{INK2}" text-anchor="middle">{name}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def cfd_svg(series, title='Cumulative flow', themed=False, labels=None, cols=None, zoom=False):
    """Stacked cumulative flow in the shared format (K-061): per band a filled polygon between its lower and upper
    cumulative edge (fill-opacity 0.18) and a 2.5 px line on its upper edge; y from 0 in steps of 25 (50 above 150);
    light grid at each step; x labels every 5th day and the last; direct labels at the right edge with today's count."""
    days = list(series)
    labels = labels or LABEL
    STACK = [c for c in globals()['STACK'] if cols is None or c in cols]
    W, H, ml, mr, mt, mb = 760, 360, 48, 128, 44, 46
    pw, ph = W - ml - mr, H - mt - mb
    tot = max(sum(series[d][c] for c in STACK) for d in days) if days else 1
    # zoom (Hide Done, owner 2026-10-22): the same cumulative lines, the axis starting just below the Done line's first value;
    # nothing is subtracted, so no line falls
    lo0 = series[days[0]][STACK[0]] if (zoom and days) else 0
    rng = tot - lo0
    step = 50 if rng > 150 else 25 if rng > 60 else 10 if rng > 25 else 5
    ymin = (lo0 // step) * step
    ymax = max(ymin + step, -(-tot // step) * step)
    n = len(days)
    x = lambda i: ml + (pw * i / (n - 1) if n > 1 else pw / 2)
    y = lambda v: mt + ph - ph * (max(v, ymin) - ymin) / (ymax - ymin)
    esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;')
    # themed=True draws with CSS custom properties (the board page defines light and dark values)
    SURFACE, INK, INK2, GRID = (('var(--surface)', 'var(--ink)', 'var(--ink2)', 'var(--grid)') if themed
                                else (globals()['SURFACE'], globals()['INK'], globals()['INK2'], globals()['GRID']))
    COLOR = {c: f'var(--c-{c})' for c in COLUMNS} if themed else globals()['COLOR']
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
         + ('style="width:100%;height:auto;display:block" ' if themed else f'width="{W}" height="{H}" ') +
         f'font-family="-apple-system,Segoe UI,Roboto,sans-serif" role="img" aria-label="{esc(title)}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         f'<text x="{ml}" y="24" font-size="15" font-weight="600" fill="{INK}">{esc(title)}</text>']
    for v in range(ymin, ymax + 1, step):
        o.append(f'<line x1="{ml}" x2="{ml + pw}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
        o.append(f'<text x="{ml - 8}" y="{y(v) + 4:.1f}" font-size="11" fill="{INK2}" text-anchor="end">{v}</text>')
    o.append(f'<text x="14" y="{mt + ph / 2:.0f}" font-size="11" fill="{INK2}" text-anchor="middle" '
             f'transform="rotate(-90 14 {mt + ph / 2:.0f})">Cards</text>')
    for i, d in enumerate(days):
        if i == n - 1 or (i % (5 if n > 15 else 2) == 0 and n - 1 - i >= (3 if n > 15 else 2)):
            o.append(f'<text x="{x(i):.1f}" y="{mt + ph + 18}" font-size="11" fill="{INK2}" text-anchor="middle">{d[5:]}</text>')
    o.append(f'<text x="{ml + pw / 2:.0f}" y="{H - 8}" font-size="11" fill="{INK2}" text-anchor="middle">Date (New York, end of day)</text>')
    lower = [0] * n
    for col in STACK:
        upper = [lower[i] + series[d][col] for i, d in enumerate(days)]
        if any(series[d][col] for d in days):
            xs = [x(i) for i in range(n)] if n > 1 else [x(0) - 30, x(0) + 30]
            up = list(zip(xs, [y(upper[i if n > 1 else 0]) for i in range(len(xs))]))
            lo = list(zip(xs, [y(lower[i if n > 1 else 0]) for i in range(len(xs))]))
            path = 'M' + ' L'.join(f'{px:.1f},{py:.1f}' for px, py in up + lo[::-1]) + ' Z'
            last = series[days[-1]][col]
            o.append(f'<path d="{path}" fill="{COLOR[col]}" fill-opacity="0.18" stroke="none">'
                     f'<title>{labels[col]}: {last} on {days[-1]}</title></path>')
            o.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in up)}" fill="none" stroke="{COLOR[col]}" '
                     f'stroke-width="2.5" stroke-linejoin="round"/>')
        lower = upper
    # direct labels at the right edge, at each band's upper edge, nudged apart so they never overlap
    top, labs = 0, []
    for col in STACK:
        v = series[days[-1]][col]
        top += v
        labs.append([col, y(top), top])
    labs.sort(key=lambda t: -t[1])
    for i in range(1, len(labs)):
        if labs[i - 1][1] - labs[i][1] < 14:
            labs[i][1] = labs[i - 1][1] - 14
    for col, ly, v in labs:
        o.append(f'<rect x="{ml + pw + 10}" y="{ly - 6:.1f}" width="10" height="10" rx="2" fill="{COLOR[col]}"/>')
        o.append(f'<text x="{ml + pw + 25}" y="{ly + 3:.1f}" font-size="11.5" fill="{INK}">{labels[col]} {v}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def cmd_cfd(a):
    cards = load()
    open(a.out, 'w', encoding='utf-8').write(cfd_svg(cum_all(cards, a.date), 'Cumulative flow, all cards'))
    print('wrote', a.out)

# ---- when to send (owner's rules, 2026-10-07) -----------------------------------------------------------
#   nothing open (every card Done)                      -> send nothing
#   >= DAILY_MIN_DONE cards closed in the last 24 h     -> daily report
#   cards waiting on the owner untouched >= STALE_DAYS,
#   and no weekly report in the last WEEKLY_DAYS        -> weekly report
#   otherwise                                           -> send nothing
DAILY_MIN_DONE, STALE_DAYS, WEEKLY_DAYS = 3, 7, 7
SENT_LOG = os.path.join(ROOT, 'reports', 'sent.log')

def sent_history():
    if not os.path.exists(SENT_LOG):
        return []
    return [ln.split() for ln in open(SENT_LOG, encoding='utf-8') if ln.strip()]

def waiting_on_owner(cards, day):
    """Open cards that need the owner: assigned to the owner or blocked on the owner, with days since last move."""
    out = []
    for c in cards:
        if c['column'] == 'done':
            continue
        if c['assignee'] == 'owner' or c['column'] == 'verify' or c.get('blocked', '').lower().startswith('owner'):
            age = (dt.date.fromisoformat(day) - dt.date.fromisoformat(c['moves'][-1][0])).days
            out.append((c, age))
    return out

def decide(cards, day):
    start = (dt.date.fromisoformat(day) - dt.timedelta(days=1)).isoformat()
    open_cards = [c for c in cards if c['column'] != 'done']
    if not open_cards:
        return 'none', 'no open cards'
    closed = [c for c in cards if any(start < d <= day and col == 'done' for d, col in c['moves'])]
    if [day, 'daily'] in sent_history() or [day, 'weekly'] in sent_history():
        return 'none', f'a report for {day} was already sent'
    if len(closed) >= DAILY_MIN_DONE:
        return 'daily', f'{len(closed)} cards closed in the last 24 hours (threshold {DAILY_MIN_DONE})'
    stale = [(c, age) for c, age in waiting_on_owner(cards, day) if age >= STALE_DAYS]
    weeklies = [d for d, k in sent_history() if k == 'weekly']
    since = (dt.date.fromisoformat(day) - dt.date.fromisoformat(max(weeklies))).days if weeklies else None
    if stale and (since is None or since >= WEEKLY_DAYS):
        return 'weekly', f'{len(stale)} cards have waited on the owner {STALE_DAYS}+ days'
    return 'none', (f'{len(closed)} closed in 24 h (threshold {DAILY_MIN_DONE}), '
                    f'{len(stale)} waiting on the owner {STALE_DAYS}+ days'
                    + (f', last weekly {since} days ago' if since is not None else ''))

def cmd_sent(a):
    day = a.date or today()
    os.makedirs(os.path.dirname(SENT_LOG), exist_ok=True)
    with open(SENT_LOG, 'a', encoding='utf-8') as fh:
        fh.write(f'{day} {a.kind}\n')
    print(f'recorded {a.kind} report sent on {day}')

# ---- nightly report in the shared format (owner, 2026-10-08; kanban/docs/nightly-report-format-summary.md) ---------
# One email, no attachment: Gmail-safe HTML (tables, inline styles and bgcolor only) plus a plain-text copy.
# Sections in order: header; CFD (first, owner 2026-10-22); waiting on you; state of the board; closure; in progress; open PRs;
# small print.
# Numbers come from the cards, git and the snapshots at report time; GitHub figures only from a file the reporting agent
# writes from the GitHub tools (--github), and the report says so when that file is missing.
SNAPS = os.path.join(ROOT, 'snapshots')
REPORT_BANDS = [('done', 'Done', ['done']), ('verify', 'Verify', ['verify']), ('review', 'Review', ['review']),
                ('in-progress', 'In progress', ['in-progress']), ('ready', 'Up next', ['ready'])]
# a true CFD, stacked from the bottom: Done, Verify, Review, In progress, Up next (work order read from the top); no Backlog
# (owner, 2026-10-22); Review its own band (K-061)
LANES = [('owner', 'You'), ('lead', 'Lead'), ('dev', 'Dev'), ('qa', 'QA')]   # guitararcade
BOARD_URL = 'https://mposey82.github.io/guitararcade/kanban/board.html'   # guitararcade: the board page on GitHub Pages
REPO_URL = 'https://github.com/mposey82/guitararcade'
LIVE = [('Hub', 'https://mposey82.github.io/guitararcade/'), ('Arcade', 'https://mposey82.github.io/guitararcade/arcade/'),
        ('Hollowstring', 'https://mposey82.github.io/guitararcade/hollowstring/'), ('Field guide', 'https://mposey82.github.io/guitararcade/guide/'),
        ('Theory cards', 'https://mposey82.github.io/guitararcade/cards/'), ('Board', BOARD_URL), ('Repository', REPO_URL),
        ('Pull requests', REPO_URL + '/pulls')]   # guitararcade: owner 2026-12-20, "put a link to the GitHub IO live links"

def state_at(cards, day):
    """{id: (column, assignee)} at the end of `day`, from the move lines."""
    out = {}
    for c in cards:
        col = None
        for d, cc in c['moves']:
            if d <= day:
                col = cc
        if col:
            out[c['id']] = (col, c['assignee'])
    return out

def snapshot(cards, day, commit='unknown'):
    """Write kanban/snapshots/<day>.json once (never overwritten) and return it."""
    import json
    os.makedirs(SNAPS, exist_ok=True)
    path = os.path.join(SNAPS, f'{day}.json')
    if os.path.exists(path):
        return json.load(open(path)), False
    snap = {'day': day, 'taken_at': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'), 'commit': commit,
            'cards': {k: list(v) for k, v in state_at(cards, day).items()}}
    open(path, 'w', encoding='utf-8').write(json.dumps(snap, indent=1) + '\n')
    return snap, True

def previous_snapshot(day):
    import json
    if not os.path.isdir(SNAPS):
        return None
    days = sorted(f[:-5] for f in os.listdir(SNAPS) if f.endswith('.json') and f[:-5] < day)
    return json.load(open(os.path.join(SNAPS, days[-1] + '.json'))) if days else None

def band_counts(states):
    return {b: sum(1 for col, _ in states.values() if col in cols) for b, _, cols in REPORT_BANDS}

def git_out(*args):
    import subprocess
    try:
        return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    except OSError:
        return ''

def nightly(cards, day, kind, github=None, images=False):
    """Build the nightly report: returns (subject, html, text, markdown)."""
    esc = lambda t: str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    branch = git_out('rev-parse', '--abbrev-ref', 'HEAD') or 'main'
    card_url = lambda cid: f'{REPO_URL}/blob/{branch}/kanban/cards/{cid}.md'
    d = dt.date.fromisoformat(day)
    prev = previous_snapshot(day)
    prev_day = prev['day'] if prev else (d - dt.timedelta(days=1)).isoformat()
    now = state_at(cards, day)
    before = {k: tuple(v) for k, v in prev['cards'].items()} if prev else state_at(cards, prev_day)
    src_24 = (f'between the snapshots of {prev_day} and {day}' if prev else
              f'from card move dates, {prev_day} to {day} (no earlier snapshot)')
    in_window = lambda dd: prev_day < dd <= day
    one_day = prev_day == (d - dt.timedelta(days=1)).isoformat()
    win = 'in the last 24 h' if one_day else f'since {prev_day}'   # the window is the snapshots' (weekly: about 7 days)
    ago = '24 h ago' if one_day else prev_day
    week0 = (d - dt.timedelta(days=7)).isoformat()
    byid = {c['id']: c for c in cards}
    finished = [c for c in cards if now.get(c['id'], ('',))[0] == 'done' and before.get(c['id'], ('',))[0] != 'done']
    finished7 = [c for c in cards if any(week0 < dd <= day and col == 'done' for dd, col in c['moves'])]
    started = [c for c in cards if any(in_window(dd) and col == 'in-progress' for dd, col in c['moves'])]
    new = [c for c in cards if in_window(c['created'])]
    waiting = []
    for c in cards:
        col = now.get(c['id'], ('',))[0]
        if not col or col == 'done':
            continue
        b = c.get('blocked', '')
        if b.lower().startswith('owner'):
            waiting.append((c, b.split(':', 1)[1].strip()))
        elif col == 'verify':
            waiting.append((c, 'approve or send back from Verify'))
        elif c['assignee'] == 'owner':
            waiting.append((c, f'your card, in {LABEL[col]}: {c["title"]}'))
    waiting.sort(key=lambda x: (x[1].startswith('your card'), x[0]['id']))
    inprog = [c for c in cards if now.get(c['id'], ('',))[0] in ('in-progress', 'review')]
    cnt_now, cnt_before = band_counts(now), band_counts(before)
    col_now = {k: sum(1 for v in now.values() if v[0] == k) for k in COLUMNS}
    col_before = {k: sum(1 for v in before.values() if v[0] == k) for k in COLUMNS}
    # CFD: month to date, reset on the 1st (owner, 2026-10-22), from the move history
    series = cum_month(cards, day)
    gh = github or {}
    merged, open_prs, act = gh.get('merged'), gh.get('open'), gh.get('actions')
    workflows = os.path.isdir(os.path.join(ROOT, '..', '.github', 'workflows')) and \
        any(f.endswith(('.yml', '.yaml')) for f in os.listdir(os.path.join(ROOT, '..', '.github', 'workflows')))
    title = 'nightly' if kind == 'daily' else kind
    subject = (f'Guitar arcade {title} {day}: {len(finished)} finished, {len(started)} started, '
               f'{len(waiting)} waiting on you')
    rec = lambda c: c.get('recommend') or 'no recommendation recorded'
    days_in = lambda c: (d - dt.date.fromisoformat(max((m[0] for m in c['moves'] if m[0] <= day), default=c['moves'][0][0]))).days   # K-209
    ch = lambda a, b: f'{a - b:+d}' if a != b else '0'
    # ---------- plain text (also the skeleton of the Markdown) ----------
    T = [subject, '', f'Day reported: {day} (New York time). Board: {BOARD_URL}', f'Repository: {REPO_URL} (branch {branch})', '',
         'CUMULATIVE FLOW, cards that have reached each state this month (resets on the 1st), in work order: '
         + ', '.join(f'{n} {sum(series[day][x] for x, _, _ in REPORT_BANDS[:i + 1])}' for i, (b, n, _) in reversed(list(enumerate(REPORT_BANDS))))
         + ' (Backlog not shown; from the cards\' move history)', '',
         'WAITING ON YOU']   # the CFD first (owner, 2026-10-22)
    T += [f'  {c["id"]}: {q.rstrip(".")}. Recommendation: {rec(c)}. {card_url(c["id"])}' for c, q in waiting] or ['  Nothing']
    T += ['', f'STATE OF THE BOARD (now / {ago}, {src_24})']
    T += [f'  {LABEL[k]:12s} {col_now[k]:3d} / {col_before[k]:3d}  ({ch(col_now[k], col_before[k])})' for k in COLUMNS]
    T += ['  Lane x column: ' + '; '.join(f'{n}: ' + ', '.join(f'{LABEL[k]} {sum(1 for c in cards if c["assignee"] == w and now.get(c["id"], ("",))[0] == k)}'
                                                         for k in COLUMNS if any(c["assignee"] == w and now.get(c["id"], ("",))[0] == k for c in cards))
                                          for w, n in LANES if any(c['assignee'] == w for c in cards))]
    T += ['', 'CLOSURE', f'  Finished {win}: {len(finished)}']
    T += [f'    {c["id"]} {c["title"]} ({c["assignee"]})' for c in finished]
    T += [f'  Finished in the last 7 days: {len(finished7)}', f'  Started {win}: {len(started)}']
    T += [f'    {c["id"]} {c["title"]} ({c["assignee"]})' for c in started]
    T += [f'  New {win}: {len(new)}']
    T += [f'    {c["id"]} {c["title"]} ({c["assignee"]})' for c in new]
    T += [f'  PRs merged {win}: ' + ((', '.join(f'#{p["number"]} {p["title"]}' for p in merged) or 'none') if merged is not None
                                              else 'not read (no GitHub data for this report)')]
    T += ['', 'IN PROGRESS (card, lane, days in column, PR)']
    T += [f'  {c["id"]} {c["title"]}: {c["assignee"]}, {days_in(c)} d in {LABEL[now[c["id"]][0]]}, {c.get("pr") or "no PR"}'
          for c in inprog] or ['  Nothing']
    # Age of accepted cards (owner, 2026-11-01, K-399: only work moved out of Backlog), as on the board's age chart
    aged = sorted((c for c in cards if c['id'] in now and now[c['id']][0] not in ('done', 'backlog') and c['created'] <= day),
                  key=lambda c: (-(dt.date.fromisoformat(day) - dt.date.fromisoformat(last_activity(c, day))).days, c['id']))
    idle_d = lambda c: (dt.date.fromisoformat(day) - dt.date.fromisoformat(last_activity(c, day))).days
    abins = [(name, sum(1 for c in aged if lo <= idle_d(c) and (hi is None or idle_d(c) <= hi))) for lo, hi, name in AGE_BINS]
    oldest = aged[:5]
    T += ['', f'AGE OF ACCEPTED CARDS ({len(aged)} out of Backlog, not Done; days since the last activity)', '  ' + ', '.join(f'{n}: {k}' for n, k in abins)]
    T += ['  Longest without activity:'] + [f'    {c["id"]} {c["title"]} ({c["assignee"]}, {LABEL[now[c["id"]][0]]}, {idle_d(c)} d idle, accepted {accepted_on(c, day)})' for c in oldest]
    T += ['', 'OPEN PRS WAITING FOR REVIEW']
    T += ([f'  #{p["number"]} {p["title"]}: CI {p.get("ci", "unknown")}' for p in open_prs] or ['  None']) if open_prs is not None \
        else ['  Not read (no GitHub data for this report)']
    T += ['', 'SMALL PRINT']
    if act:
        T += [f'  GitHub Actions minutes: {act.get("minutes_24h")} in the last 24 h, {act.get("minutes_month")} month to date '
              f'({act.get("source", "source not given")}). Plan: 3,000 included a month plus a $20 budget (about 3,333 more Linux minutes).']
    elif not workflows:
        T += ['  GitHub Actions minutes: 0. The repository has no workflows (.github/workflows), so nothing runs (no CI, owner\'s rule).']
    else:
        T += ['  GitHub Actions minutes: not read (no GitHub data for this report).']
    T += ['  Credits: not recorded by this project.', '  Claude usage: not reported (no API gives it).']
    text = '\n'.join(T)
    # ---------- HTML: Gmail-safe ----------
    F = 'font-family:Arial,Helvetica,sans-serif'
    th = f'style="{F};font-size:12px;color:{INK2};text-align:left;padding:3px 8px;border-bottom:1px solid #d6d4ce"'
    td = f'style="{F};font-size:13px;color:{INK};padding:3px 8px;border-bottom:1px solid #ecebe7;vertical-align:top"'
    tdr = td.replace('vertical-align:top', 'vertical-align:top;text-align:right')
    h2 = lambda t: f'<tr><td style="{F};font-size:15px;font-weight:bold;color:{INK};padding:18px 0 6px">{t}</td></tr>'
    link = lambda cid: f'<a href="{card_url(cid)}" style="color:#1c5cab;white-space:nowrap">{cid}</a>'
    H = [f'<table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff"><tr><td>'
         f'<table width="720" cellpadding="0" cellspacing="0" border="0">',
         f'<tr><td style="{F};font-size:19px;font-weight:bold;color:{INK};padding:4px 0">Guitar arcade {title} report, {esc(day)}</td></tr>',
         f'<tr><td style="{F};font-size:13px;color:{INK2};padding:0 0 4px">Day reported: {esc(day)} (New York time). '
         f'<a href="{BOARD_URL}" style="color:#1c5cab">Board</a> &middot; <a href="{REPO_URL}/tree/{branch}" style="color:#1c5cab">Repository</a> ({esc(branch)})</td></tr>',
         h2('Waiting on you')]
    if waiting:
        H.append(f'<tr><td><table cellpadding="0" cellspacing="0" border="0" width="100%"><tr><th {th}>Card</th><th {th}>Decision</th><th {th}>Recommendation</th></tr>')
        H += [f'<tr><td {td}>{link(c["id"])}</td><td {td}>{esc(q)}</td><td {td}>{esc(rec(c))}</td></tr>' for c, q in waiting]
        H.append('</table></td></tr>')
    else:
        H.append(f'<tr><td {td}>Nothing</td></tr>')
    H.append(h2('State of the board'))
    H.append(f'<tr><td style="{F};font-size:12px;color:{INK2};padding:0 0 4px">Now against {esc(ago)}, {esc(src_24)}.</td></tr>')
    H.append(f'<tr><td><table cellpadding="0" cellspacing="0" border="0"><tr><th {th}>Column</th><th {th}>Now</th><th {th}>{esc(ago)}</th><th {th}>Change</th></tr>')
    H += [f'<tr><td {td}>{LABEL[k]}</td><td {tdr}>{col_now[k]}</td><td {tdr}>{col_before[k]}</td><td {tdr}>{ch(col_now[k], col_before[k])}</td></tr>' for k in COLUMNS]
    H.append('</table></td></tr>')
    H.append(f'<tr><td style="padding-top:8px"><table cellpadding="0" cellspacing="0" border="0"><tr><th {th}>Lane</th>' + ''.join(f'<th {th}>{LABEL[k]}</th>' for k in COLUMNS) + '</tr>')
    for w, n in LANES:
        row = [sum(1 for c in cards if c['assignee'] == w and now.get(c['id'], ('',))[0] == k) for k in COLUMNS]
        if any(row):
            H.append(f'<tr><td {td}>{n}</td>' + ''.join(f'<td {tdr}>{v or ""}</td>' for v in row) + '</tr>')
    H.append('</table></td></tr>')
    H.append(h2('Closure'))
    li = lambda c: f'{link(c["id"])} {esc(c["title"])} <span style="color:{INK2}">({esc(c["assignee"])})</span>'
    rows = [(f'Finished {win}: {len(finished)}', finished), (f'Finished in the last 7 days: {len(finished7)}', []),
            (f'Started {win}: {len(started)}', started), (f'New {win}: {len(new)}', new)]
    for head, cs in rows:
        H.append(f'<tr><td {td}><b>{head}</b>' + ''.join(f'<br>&nbsp;&nbsp;{li(c)}' for c in cs) + '</td></tr>')
    pm = (', '.join(f'<a href="{REPO_URL}/pull/{p["number"]}" style="color:#1c5cab">#{p["number"]}</a> {esc(p["title"])}' for p in merged) or 'none') \
        if merged is not None else 'not read (no GitHub data for this report)'
    H.append(f'<tr><td {td}><b>PRs merged {win}:</b> {pm}</td></tr>')
    # CFD: one table, one column per day, cells with no gaps so the bands join; placed first, after the header (owner, 2026-10-22)
    cfd_at = len(H)
    # the board's pictures as inline PNGs (owner, 2026-10-22: "the same picture as on the board"); `images` set by cmd_report
    if images:
        H.append(h2(f'Cumulative flow, {day[:7]} to {day}'))
        H.append(f'<tr><td><img src="cid:att0" width="720" alt="Cumulative flow, month to date" style="display:block;width:720px;max-width:100%;height:auto"></td></tr>')
        H.append(f'<tr><td style="{F};font-size:11px;color:{INK2};padding-top:4px">The board\'s chart. Resets on the 1st: cards Done before the month are '
                 f'left out, so Done starts at 0. Each line counts the cards that have reached that state or a later one, so no line falls; read left '
                 f'to right, the gap between two lines is the time between those states. Backlog not shown.</td></tr>')
        H.append(h2('Flow by month'))
        H.append(f'<tr><td><img src="cid:att1" width="720" alt="Mean cycle time and WIP per state, by month" style="display:block;width:720px;max-width:100%;height:auto"></td></tr>')
        H.append(f'<tr><td style="{F};font-size:11px;color:{INK2};padding-top:4px">Mean WIP: the end-of-day count in each state, averaged over the '
                 f'month\'s days. Mean cycle time: days in the state, averaged over the visits that ended in the month (open visits not counted). '
                 f'Each visit counts whole days, at least 1 (same day or under 24 h is 1 day), from the times its moves were committed.</td></tr>')
    blk = H[cfd_at:]; del H[cfd_at:]; H[3:3] = blk                 # header rows are H[0:3]
    H.append(h2('In progress'))
    if inprog:
        H.append(f'<tr><td><table cellpadding="0" cellspacing="0" border="0" width="100%"><tr><th {th}>Card</th><th {th}>Lane</th><th {th}>Days in column</th><th {th}>PR</th></tr>')
        H += [f'<tr><td {td}>{li(c)}{" &middot; Review" if now[c["id"]][0] == "review" else ""}</td><td {td}>{esc(c["assignee"])}</td><td {tdr}>{days_in(c)}</td><td {td}>{esc(c.get("pr") or "none")}</td></tr>'
              for c in inprog]
        H.append('</table></td></tr>')
    else:
        H.append(f'<tr><td {td}>Nothing</td></tr>')
    H.append(h2(f'Age of accepted cards ({len(aged)} out of Backlog, not Done; days since the last activity)'))
    H.append(f'<tr><td {td}>' + ', '.join(f'{n}: {k}' for n, k in abins) + '</td></tr>')
    H.append(f'<tr><td {td}>Longest without activity:</td></tr>')
    H += [f'<tr><td {td}>{li(c)}, {LABEL[now[c["id"]][0]]}, {idle_d(c)} d idle, accepted {accepted_on(c, day)}</td></tr>' for c in oldest]
    H.append(h2('Open PRs waiting for review'))
    if open_prs is None:
        H.append(f'<tr><td {td}>Not read (no GitHub data for this report).</td></tr>')
    elif not open_prs:
        H.append(f'<tr><td {td}>None</td></tr>')
    else:
        H += [f'<tr><td {td}><a href="{REPO_URL}/pull/{p["number"]}" style="color:#1c5cab">#{p["number"]}</a> {esc(p["title"])}: CI {esc(p.get("ci", "unknown"))}</td></tr>' for p in open_prs]
    H.append(h2('Small print'))
    H += [f'<tr><td style="{F};font-size:12px;color:{INK2};padding:2px 0">{esc(x.strip())}</td></tr>' for x in T[T.index('SMALL PRINT') + 1:]]
    H.append('</table></td></tr></table>')
    html = '\n'.join(H)
    md = text.replace(subject, f'# {subject}', 1)
    return subject, html, text, md

# ---- the board as one self-contained page, published as the pinned Artifact -------------------------------
def board_page(cards, day, commit):
    """The interactive board: kanban/board_template.html with the cards, the CFD and the tokens filled in."""
    import json
    mser = cum_month(cards, day)
    sessions = {}
    try:
        sessions = {k: v for k, v in json.load(open(os.path.join(ROOT, 'sessions.json'))).items() if not k.startswith('_')}
    except (OSError, ValueError):
        pass
    data = {'day': day, 'commit': commit, 'repo': REPO_URL + '/', 'branch': git_out('rev-parse', '--abbrev-ref', 'HEAD') or 'main', 'columns': COLUMNS, 'labels': LABEL, 'sessions': sessions, 'who': dict(LANES),
            'cfd': cfd_svg(mser, f"Cumulative flow, {day[:7]} to {day} (resets monthly)", themed=True),
            'cfd_zoom': cfd_svg(cum_window(cards, (dt.date.fromisoformat(day) - dt.timedelta(days=6)).isoformat(), day), f"Last 7 days to {day} (cards in play in the window)", themed=True),
            'flow': metrics_svg(month_metrics(cards, day), f"Flow by month, to {day}", themed=True),
            'biweekly': biweekly(cards, day), 'little': little_svg(rolling_little(cards, day), f"Little's law, rolling 14 days, to {day}"), 'limits': {k: list(v) for k, v in LIMITS.items()},
            'age_warn': sum(limit_findings(cards, day), []),
            'age': age_scatter_svg(cards, day, themed=True),
            'cards': [{'id': c['id'], 'title': c['title'], 'type': c['type'], 'assignee': c['assignee'],
                       'column': c['column'], 'release': c['release'], 'since': c['moves'][-1][0], 'created': c['created'], 'last': last_activity(c, day), 'accepted': accepted_on(c, day),
                       'blocked': c.get('blocked', ''), 'body': c['body'].strip()} for c in cards
                      if c['column'] != 'done' or c['moves'][-1][0] >= (dt.date.fromisoformat(day) - dt.timedelta(days=7)).isoformat()]}   # Done lane: the last 7 days (K-501)
    light = {'surface': '#fcfcfb', 'bg': '#f3f2ef', 'lane': '#ebeae6', 'card': '#ffffff', 'ink': '#0b0b0b', 'ink2': '#52514e',
             'line': '#d6d4ce', 'grid': '#e4e3df', 'warn': '#b3261e', 'warnbg': '#fbeceb', 'accent': '#1c5cab',
             'on-accent': '#ffffff', 'pendbg': '#fdeee6', 'link': '#1c5cab', 'ok': '#2f7d3a', 'on-strong': '#ffffff',
             'w-owner': COLOR['verify'], 'w-lead': '#1c5cab', 'w-dev': COLOR['in-progress'], 'w-modeler': COLOR['in-progress'], 'w-ebd': '#2f7d6a', 'w-ebdreport': '#3f8f5a', 'w-ebdcalc': '#4f7f2f', 'w-baseband': '#9a4f2a', 'w-rfchain': '#7a4cc2', 'w-writer': '#8a6d1f', 'w-qa': '#a3324f', 'w-ebdlead': '#1f6f5c', 'w-ebdwriter': '#6d5a1a', 'w-ebdqa': '#8a2a44', 'w-ebdbuild': '#4a5a6a', 'w-swbuild': '#3a4f7a', 'w-swlead': '#2a6fb0', 'w-swcoder': '#4a6a9a', 'w-swtest': '#5a5a8a', 'w-swui': '#3a6a8a', 'w-swux': '#6a5a8a', 'w-ebdresearch': '#5f6f2a', 'w-ebdcoder': '#3a6a5a', 'w-ebdtest': '#4a6a4a', 'w-ebdui': '#2a6a6a', 'w-ebdux': '#5a6a3a', 'blk-owner': '#b3261e', 'blk-ownerbg': '#fbeceb', 'blk-other': '#6f42c1', 'blk-otherbg': '#f2edfa', **{f'c-{k}': v for k, v in COLOR.items()}}
    dark = {'surface': '#1a1a19', 'bg': '#121211', 'lane': '#181817', 'card': '#232321', 'ink': '#ffffff', 'ink2': '#c3c2b7',
            'line': '#3a3936', 'grid': '#2f2e2c', 'warn': '#ff8a80', 'warnbg': '#3a1f1d', 'accent': '#3987e5',
            'on-accent': '#0b0b0b', 'pendbg': '#3a2418', 'link': '#86b6ef', 'ok': '#6cc177', 'on-strong': '#10161d',
            'w-owner': DARK_COLOR['verify'], 'w-lead': '#86b6ef', 'w-dev': DARK_COLOR['in-progress'], 'w-modeler': DARK_COLOR['in-progress'], 'w-ebd': '#6cc1ad', 'w-ebdreport': '#83c99a', 'w-ebdcalc': '#a3c97a', 'w-baseband': '#e09a72', 'w-rfchain': '#b394ea', 'w-writer': '#d6b45a', 'w-qa': '#f08aa0', 'w-ebdlead': '#5fc4a8', 'w-ebdwriter': '#c9ad5a', 'w-ebdqa': '#e88aa2', 'w-ebdbuild': '#9fb0c2', 'w-swbuild': '#9cb0de', 'w-swlead': '#7fb2e8', 'w-swcoder': '#a0b8e0', 'w-swtest': '#b0b0e0', 'w-swui': '#90c0e0', 'w-swux': '#c0b0e0', 'w-ebdresearch': '#c4d07a', 'w-ebdcoder': '#8ccab4', 'w-ebdtest': '#a4c8a4', 'w-ebdui': '#7ccaca', 'w-ebdux': '#b8c890', 'blk-owner': '#ff8a80', 'blk-ownerbg': '#3a1f1d', 'blk-other': '#b394ea', 'blk-otherbg': '#2a2238', **{f'c-{k}': v for k, v in DARK_COLOR.items()}}
    tok = lambda d: ';'.join(f'--{k}:{v}' for k, v in d.items())
    js = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    t = open(os.path.join(ROOT, 'board_template.html'), encoding='utf-8').read()
    t = t.replace('__LIVE__', ' &middot; '.join(f'<a href="{u}" target="_blank" rel="noopener">{n}</a>' for n, u in LIVE))   # guitararcade
    for k, v in (('__LIGHT__', tok(light)), ('__DARK__', tok(dark)), ('__DATA__', js)):
        assert k in t, k
        t = t.replace(k, v)
    return t

def cmd_apply(a):
    """Apply the owner's board actions: a JSON list of the artifact db `actions` docs, each with its `id`.
    kind move: a move line plus a note. approve / reject: the move (Verify to Done, or back to In progress) plus a
    note with the reason. comment (or note): a note under ## Notes. Team notes (card "board") and the agents' own
    replies (by "lane:...") change no card. Withdrawn approvals or rejections (to null) leave only their text.
    Prints the ids applied and the ones refused with the reason; the lead then marks the applied ones in the db."""
    import json
    acts = json.load(open(a.file))
    acts = sorted((x for x in acts if x.get('status') == 'pending'), key=lambda x: x['at'])
    cards = load()
    done, refused = [], []
    for x in acts:
        day, kind, text = ny_date(x['at']), x.get('kind', 'comment'), ' '.join((x.get('text') or '').split())   # NY date, as move
        if x['card'] == 'board' or str(x.get('by', '')).startswith('lane:'):
            done.append(x['id']); continue
        try:
            c = find(cards, x['card'])
        except SystemExit:
            refused.append((x['id'], 'no such card')); continue
        line = None
        if x.get('to'):
            if c['column'] != x['from']:
                refused.append((x['id'], f'{c["id"]} is now in {c["column"]}, the change was from {x["from"]}')); continue
            old = (c['column'], list(c['moves']))
            c['column'] = x['to']; c['moves'].append((max(day, c['moves'][-1][0]), x['to']))
            errs = problems(cards)
            if errs:
                c['column'], c['moves'] = old; refused.append((x['id'], '; '.join(errs))); continue
            line = {'approve': 'approved in Verify, moved to Done', 'reject': 'rejected in Verify, sent back to In progress'
                    }.get(kind, f'moved {LABEL[x["from"]]} to {LABEL[x["to"]]}') + (f': {text}' if text else '.')
        elif text:
            line = ('(withdrawn rejection) ' if kind == 'reject' else '') + text
        if line:
            c['body'] = c['body'].rstrip() + f'\n- {day} owner (board): {line}\n'
            write(c)
        done.append(x['id'])
    print(json.dumps({'applied': done, 'refused': refused}, indent=1))

def cmd_page(a):
    import subprocess
    cards = load()
    errs = problems(cards)
    if errs:
        sys.exit('fix these first:\n' + '\n'.join(errs))
    try:
        commit = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    except OSError:
        commit = 'unknown'
    out = os.path.join(ROOT, 'board.html')
    open(out, 'w', encoding='utf-8').write(board_page(cards, a.date or today(), commit or 'unknown'))
    print('wrote kanban/board.html')

def report_pngs(cards, day, rep_dir):
    """The board's month-to-date CFD and the flow-by-month chart as small PNGs for the email (Gmail strips SVG): rendered in
    Chromium at 1.5x, cut to 128 colours (the fixed state colours stay exact). Writes <day>-attachments.json, the list
    send_message takes. Returns the PNG names, or [] when Chromium or Pillow is missing."""
    import base64, json, subprocess
    svgs = {f'{day}-cfd.png': cfd_svg(cum_month(cards, day), f'Cumulative flow, {day[:7]} to {day} (resets monthly)'),
            f'{day}-flow.png': metrics_svg(month_metrics(cards, day), f'Flow by month, to {day}')}
    js = os.path.join(ROOT, 'svg2png.js')
    try:
        for name, svg in svgs.items():
            src = os.path.join(rep_dir, name[:-4] + '-src.svg')
            open(src, 'w', encoding='utf-8').write(svg)
            subprocess.run(['node', js, src, os.path.join(rep_dir, name)], check=True, timeout=120, capture_output=True)
            os.remove(src)
        from PIL import Image
        att = []
        for name in svgs:
            f = os.path.join(rep_dir, name)
            Image.open(f).convert('RGB').quantize(colors=128, method=Image.Quantize.MEDIANCUT).save(f, optimize=True)
            att.append({'filename': name.split('-', 3)[-1], 'mimeType': 'image/png', 'inline': True,
                        'content': base64.b64encode(open(f, 'rb').read()).decode()})
        json.dump(att, open(os.path.join(rep_dir, f'{day}-attachments.json'), 'w'))
        return list(svgs)
    except Exception as e:                                   # no Chromium, node or Pillow: send without the pictures
        print(f'PNG render failed: {e}')
        return []

def cmd_report(a):
    import json
    cards = load()
    errs = problems(cards)
    if errs:
        sys.exit('fix these first:\n' + '\n'.join(errs))
    day = a.date or ((dt.date.fromisoformat(today()) - dt.timedelta(days=1)).isoformat() if a.yesterday else today())
    kind, why = decide(cards, day)
    if a.kind:
        kind, why = a.kind, f'forced with --kind ({why})'
    print(f'decision: {kind} ({why})')
    snap, made = snapshot(cards, day, git_out('rev-parse', '--short', 'HEAD') or 'unknown')
    print(f'snapshot kanban/snapshots/{day}.json ' + ('written' if made else 'already there'))
    if kind == 'none':
        return
    github = json.load(open(a.github)) if a.github else None
    rep_dir = os.path.join(ROOT, 'reports'); os.makedirs(rep_dir, exist_ok=True)
    series = cum_all(cards, day)
    open(os.path.join(rep_dir, f'{day}-cfd.svg'), 'w', encoding='utf-8').write(
        cfd_svg(cum_month(cards, day), f'Cumulative flow, {day[:7]} to {day} (resets monthly)'))
    open(os.path.join(ROOT, 'cfd.svg'), 'w', encoding='utf-8').write(cfd_svg(series, 'Cumulative flow, all cards'))
    pngs = report_pngs(cards, day, rep_dir)
    subject, html, text, md = nightly(cards, day, kind, github, images=bool(pngs))
    open(os.path.join(rep_dir, f'{day}.md'), 'w', encoding='utf-8').write(
        md + f'\n\n![Cumulative flow]({day}-cfd.svg)\n' + (f'\n![Flow by month]({day}-flow.png)\n' if pngs else ''))
    open(os.path.join(rep_dir, f'{day}-email.html'), 'w', encoding='utf-8').write(html)
    open(os.path.join(rep_dir, f'{day}.txt'), 'w', encoding='utf-8').write(text + '\n')
    print(f'wrote kanban/reports/{day}.md, {day}.txt, {day}-email.html and {day}-cfd.svg')
    if pngs:
        print(f'inline images for send_message attachments, in this order (inline: true, mimeType image/png): '
              + ', '.join(pngs) + f'; their base64 is in kanban/reports/{day}-attachments.json')
    else:
        print('no PNGs (Chromium unavailable): the email goes without the charts')
    print('subject: ' + subject)
    print('\n----- email body -----\n' + text)

def cmd_snapshot(a):
    cards = load()
    snap, made = snapshot(cards, a.date or today(), git_out('rev-parse', '--short', 'HEAD') or 'unknown')
    print(f"snapshot kanban/snapshots/{snap['day']}.json " + ('written' if made else 'already there'))

READ_ONLY = {'check', 'mine', 'summary', 'cfd', 'report', 'sent'}     # --board: these never commit

def board_worktree():
    """K-501: the board lives on branch `board`. Keep a worktree of origin/board at <repo>/.board (gitignored), up to date."""
    import subprocess
    env0 = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    wl = subprocess.run(['git', 'worktree', 'list', '--porcelain'], cwd=ROOT, capture_output=True, text=True, env=env0).stdout
    top = wl.split('\n', 1)[0].split(' ', 1)[1].strip()     # the main checkout: one .board/ shared by all its worktrees
    wt = os.path.join(top, '.board')
    env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}   # a hook's GIT_DIR/GIT_INDEX_FILE must not leak into .board
    run = lambda *c, cwd=top: subprocess.run(['git', *c], cwd=cwd, capture_output=True, text=True, env=env)
    r = run('fetch', '-q', 'origin', 'board')
    if r.returncode:
        sys.exit('git fetch origin board failed: ' + r.stderr.strip())
    if not os.path.isdir(os.path.join(wt, 'kanban')):
        r = run('worktree', 'add', '-q', '-B', 'board', wt, 'origin/board')
        if r.returncode:
            sys.exit('cannot create .board: ' + r.stderr.strip())
    else:
        r = run('pull', '-q', '--no-rebase', '--autostash', 'origin', 'board', cwd=wt)   # card notes edited in .board/ ride along
        if r.returncode:
            sys.exit('git pull in .board failed (resolve there, keeping both sides): ' + r.stderr.strip())
    return wt, run

def board_mode(argv):
    """python3 kanban/kanban.py --board <command> ...: run the board branch's own kanban.py in .board/, then commit and push
    what it changed (after `check` passes), with the card id from the command or --card K-###."""
    import subprocess
    args = [x for x in argv if x != '--board']
    card = None
    if '--card' in args:
        i = args.index('--card'); card = args[i + 1]; del args[i:i + 2]
    if not args:
        sys.exit('usage: kanban.py --board <command> [args] [--card K-###]')
    wt, run = board_worktree()
    script = os.path.join(wt, 'kanban', 'kanban.py')
    env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    r = subprocess.run([sys.executable, script, *args], cwd=wt, env=env)
    if r.returncode or args[0] in READ_ONLY:
        sys.exit(r.returncode)
    if not run('status', '--porcelain', cwd=wt).stdout.strip():
        print('board: nothing changed'); return
    c = subprocess.run([sys.executable, script, 'check'], cwd=wt, env=env)
    if c.returncode:
        sys.exit('board: check failed; nothing committed (fix in .board/ and commit there)')
    card = card or next((m.group(0) for x in args for m in [re.fullmatch(r'K-\d+', x)] if m), None)
    if not card:
        sys.exit('board: changes are in .board/ but not committed: name the card, e.g. --card K-501')
    run('add', '-A', 'kanban', cwd=wt)
    msg = f'[{card}] board: {" ".join(a for a in args if len(a) < 60)}'[:100]
    r = run('commit', '-q', '-m', msg + '\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>', cwd=wt)
    if r.returncode:
        sys.exit('board: commit failed: ' + r.stderr.strip())
    for _ in range(2):
        if not run('push', '-q', 'origin', 'board', cwd=wt).returncode:
            print('board: committed and pushed -', msg); return
        pr = run('pull', '-q', '--no-rebase', '--autostash', 'origin', 'board', cwd=wt)   # card notes edited in .board/ ride along
        if pr.returncode:
            sys.exit('board: push rejected and the merge conflicts; resolve in .board/, then push')
    sys.exit('board: push failed')

MOVED = os.path.join(ROOT, 'MOVED_TO_BOARD')    # K-501 cutover marker: present on switch/ebd/vdac, absent on `board`

def main():
    if '--board' in sys.argv[1:] or (os.path.exists(MOVED) and '--here' not in sys.argv[1:]):
        return board_mode([x for x in sys.argv[1:] if x != '--board'])
    sys.argv = [x for x in sys.argv if x != '--here']
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    s = p.add_subparsers(dest='cmd', required=True)
    pc = s.add_parser('check'); pc.add_argument('--release', action='store_true', help='also fail when the process files differ from origin/switch (K-452)')
    pc.set_defaults(f=cmd_check)
    s.add_parser('board').set_defaults(f=cmd_board)
    mi = s.add_parser('mine'); mi.set_defaults(f=cmd_mine); mi.add_argument('role')
    s.add_parser('summary').set_defaults(f=cmd_summary)
    ar = s.add_parser('archive'); ar.set_defaults(f=cmd_archive); ar.add_argument('--days', type=int, default=7)
    n = s.add_parser('new'); n.set_defaults(f=cmd_new)
    n.add_argument('--title', required=True); n.add_argument('--type', required=True, choices=TYPES)
    n.add_argument('--assignee', required=True, choices=ASSIGNEES); n.add_argument('--column', choices=COLUMNS)
    n.add_argument('--release')
    m = s.add_parser('move'); m.set_defaults(f=cmd_move); m.add_argument('id'); m.add_argument('column')
    b = s.add_parser('block'); b.set_defaults(f=cmd_block); b.add_argument('id'); b.add_argument('reason')
    b.add_argument('--recommend', help="the lead's recommendation, shown beside the decision in the report")
    u = s.add_parser('unblock'); u.set_defaults(f=cmd_unblock); u.add_argument('id')
    c = s.add_parser('cfd'); c.set_defaults(f=cmd_cfd); c.add_argument('--out', default=os.path.join(ROOT, 'cfd.svg'))
    c.add_argument('--date')
    r = s.add_parser('report'); r.set_defaults(f=cmd_report); r.add_argument('--date')
    r.add_argument('--kind', choices=['daily', 'weekly'])
    r.add_argument('--yesterday', action='store_true',
                   help='report the New York day that just ended (the scheduled run at midnight New York time uses this)')
    r.add_argument('--github', help='JSON the reporting agent wrote from the GitHub tools: merged, open, actions')
    sn = s.add_parser('snapshot'); sn.set_defaults(f=cmd_snapshot); sn.add_argument('--date')
    g = s.add_parser('page'); g.set_defaults(f=cmd_page); g.add_argument('--date')
    ap = s.add_parser('apply'); ap.set_defaults(f=cmd_apply); ap.add_argument('file')
    t = s.add_parser('sent'); t.set_defaults(f=cmd_sent); t.add_argument('kind', choices=['daily', 'weekly'])
    t.add_argument('--date')
    a = p.parse_args(); a.f(a)

if __name__ == '__main__':
    main()
