---
name: kanban
description: Read and update the Guitar arcade Kanban board (kanban/cards/K-###.md): add a card, move it, block it on the owner, regenerate BOARD.md and the board page, and run the before-commit routine. Use before starting any work, before every commit, and whenever work changes state.
---

# Kanban

Roles and rules are in `AGENTS.md`; this is the mechanics. Run everything from the repo root.

## Read the board
```
git pull --no-rebase origin main
python3 kanban/kanban.py check      # must print "0 problems"
python3 kanban/kanban.py mine lead  # your open cards
```
Then read `kanban/BOARD.md` (counts, Waiting on someone, columns) and the cards you'll touch.

## Card format
```
---
id: K-009
title: Night Drive: diagonal and one-string routes
type: feature          # feature bug test design process decision chore
assignee: lead         # owner lead dev qa
column: ready          # backlog ready in-progress review verify done
created: 2026-12-20
blocked: owner: <the exact question>   # only while waiting; set with `block`
pr: 12                 # once a PR exists
branch: claude/k009-routes
verifier: owner        # Verify cards only
move: 2026-12-20 ready # one per move, oldest first; the last equals column
---
## Goal
## Done when
## Notes
```
Titles say what the work produces. **Done when** is checkable: files, numbers, who checked it. Notes are dated. Never rewrite `move:` lines.

## Commands
```
python3 kanban/kanban.py new --title "…" --type feature --assignee lead --column ready --goal "…" --done-when "…"
python3 kanban/kanban.py move K-009 in-progress
python3 kanban/kanban.py set K-009 branch claude/k009-routes
python3 kanban/kanban.py note K-009 "Bot run: 34/34 on the beat; real guitar not tested"
python3 kanban/kanban.py block K-009 "owner: open positions allowed, or keep moving them up 12 frets?"
python3 kanban/kanban.py unblock K-009
python3 kanban/kanban.py move K-009 verify --verifier owner
python3 kanban/kanban.py board && python3 kanban/kanban.py page
```
`move` refuses a change that breaks a WIP limit.

## Before every commit
1. Pull, `check` passes.
2. If a card changed state: `move`, then `board`, in the same commit as the work.
3. Message: `[K-###] what changed` (hook: `git config core.hooksPath tools/hooks`, once per clone).
4. Push the branch; on rejection `git pull --no-rebase`, keep both sides, regenerate `BOARD.md`/`board.html`, re-run `check`, push. Never force-push.

## A question for the owner
Goes in the header with `block`, one question per card, and also ends the chat reply as a **Waiting on you** item written out in full with the recommendation (never just "see K-###"). When the owner answers: `unblock` plus a dated note with the answer, in one commit.
