---
name: kanban
description: Read and update the Guitar arcade Kanban board (kanban/cards/K-###.md) - add a card, move it, flag it as waiting on the owner or another agent, regenerate BOARD.md, and run the before-commit routine. Use before starting any work, before every commit, and whenever work changes state.
---

# Kanban

One board holds all work for the owner, the lead, Sonnet devs and QA. It is the board code of the owner's other Kanban repo (`kanban/kanban.py`, see its header); only the roles, types and links differ. Roles and rules are in `AGENTS.md`; this skill is
the mechanics. Everything runs from the repository root with the standard library only.

## Read the board

```
git pull --no-rebase origin <branch>
python3 kanban/kanban.py check      # must print "0 problems"
```
Then read `kanban/BOARD.md`: the counts, **Waiting on someone**, and each column. Read the cards you are about to
touch in `kanban/cards/`.

## Card format

```
---
id: K-009
title: Night Drive: diagonal routes up the neck
type: feature           # feature design test bug process decision chore (also model report verification)
assignee: lead          # owner lead dev qa
column: ready           # backlog ready in-progress review verify done
release: -              # this repo has no releases yet
created: 2026-10-07
blocked: owner: <the question>      # only while waiting; remove with unblock
move: 2026-10-07 ready              # one per move, oldest first; the last equals column
---
## Goal
## Done when
## Notes
```
Write titles as what the work produces. **Done when** must be checkable: the files, the numbers, who reviewed it.
Add dated notes under `## Notes` as work goes, e.g. results, decisions and links to commits. Never rewrite `move:` lines.

## Commands

```
python3 kanban/kanban.py new --title "…" --type feature --assignee lead [--column ready]
python3 kanban/kanban.py move K-009 in-progress
python3 kanban/kanban.py block K-009 "owner: which C_x value should the first validation use?"
python3 kanban/kanban.py unblock K-009
python3 kanban/kanban.py board      # regenerate kanban/BOARD.md after any change
```
`move` refuses a change that breaks the rules, for example a third card in progress for one agent.

**A question to the owner goes in the header, only with `block`** (owner, 2026-10-28, K-396: "I have an email saying these need
support but board doesn't reflect this"). The board, its "needs you" bar and the weekly report read only the `blocked:` field in the
card's header. A `blocked:` line typed in the notes is invisible to all three; `kanban.py check` now fails on one. One question per card:
a new `block` replaces the old one, so when a card has a new question, `block` it again with the new question in full (and keep the
old one as a dated note if it matters). When the owner answers, `unblock` the card in the same commit as the note with the answer.
Before telling the lead that a card waits on the owner (or sending a pause notice), check that the question shows on the board.

## Rules of thumb

- Take a card before starting: move it to In progress. At most 2 in progress for the lead, 1 for a dev or QA.
  A subagent works on its parent's card and holds none of its own.
- Waiting on someone: `block` with who and the exact question, and keep working on something else.
- Finished: move to Review and say on the card who reviews it. The reviewer moves it to Done (or to Verify when the
  owner must approve it, see AGENTS.md), or back to In progress with a note saying what is missing.
- Anything the owner should try with the guitar goes to Verify after merge and deploy, with what to try and the live link
  in a dated note (AGENTS.md section 2).
- Verify belongs to the owner: a card leaves it only on the owner's word, recorded as a dated note in the owner's words.
- A question for the owner also ends your chat reply: `Card K-###, need from you: …`. The question is written out in full, with a one-line example where it helps and the recommendation, never "see K-###" (owner, 2026-10-28).
- New work found along the way gets its own card. Do not widen the card you are on.

## Before every commit

1. Pull and read the board (above).
2. `python3 kanban/kanban.py check` passes, and `python3 tools/build_all.py` when pages changed.
3. If a card changed state: `move`, then `board`, in the same commit as the work.
4. Commit message: `[K-###] what changed`. The hook checks the ID exists:
   `git config core.hooksPath tools/hooks` (once per clone).
5. Push with `git push -u origin <branch>`. If it is rejected, `git pull --no-rebase`, merge keeping both sides,
   re-run `check` and `board`, then push. Never force-push.

A merge conflict in `kanban/BOARD.md` is resolved by regenerating it: take either side, then run `kanban.py board`.

## Fields and notes in this repo

`kanban.py` has no `note` or `set` command: edit the card file. Add notes under `## Notes` as `- YYYY-MM-DD lead: …` with
results, numbers, the build commit and what was **not** tested (a real guitar, until the owner has played it). Set `pr: 12` in
the header when the PR opens; write the branch as a note.

## The board page

`python3 kanban/kanban.py board` writes `kanban/BOARD.md`; `python3 kanban/kanban.py page` writes `kanban/board.html`. Commit both
with the card change. GitHub Pages serves the page at https://mposey82.github.io/guitararcade/kanban/board.html after each merge,
with the live links at the top. It is read-only there: the owner's answers come in chat and the lead files them on the cards.
The pinned board, https://claude.ai/artifact/8mBo3E6JCi2QHVSQhK4CDT, is the same page with the Artifact database declared
(`capabilities: {db: {}}`, as the owner's other board). There the owner can move cards, Approve or Reject in Verify and comment; it all
lands in the db collection `actions`. Republish it (run `page`, then publish `kanban/board.html` to that Artifact, keeping the
declaration) when a card goes to Verify and when the owner asks.

Filing the owner's actions (lead, at the start of each session or when the owner says so): read `actions`, save the docs with their
ids as a JSON list, run `python3 kanban/kanban.py apply <file>` (moves, approvals and rejections become move lines and a note;
comments become notes), tell the owner about any refused ones, mark the applied ids `status: "applied"`, reply on the card with
`{card, kind: "reply", text, by: "lane:lead", status: "applied"}` where a comment asks something, then `board`, `check`, commit and
republish.
A merge conflict in `BOARD.md` or `board.html` is fixed by regenerating, never by hand.
