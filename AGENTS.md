# AGENTS.md: rules for the Guitar arcade repo

Guitar-learning games for one player (the owner), played on a phone with a real guitar through the mic: the **arcade** (12 games and a tuner), **Hollowstring** (a JRPG), the **field guide**, the **theory cards** and the **hub**. Served by GitHub Pages from `main`, the **only** place the games ship: hub https://mposey82.github.io/guitararcade/ · arcade `arcade/` · Hollowstring `hollowstring/` · field guide `guide/` · theory cards `cards/`.
Adopted 2026-12-20 from the owner's standards in two private repos (board, card format, commit hook; short rules, roles, merging, talking to the owner), cut to what a one-player game repo needs. `CLAUDE.md` imports this file; edit the rules here.

## 1. Roles
| Role | Who | Does |
|---|---|---|
| **Owner** | the human | Decides; plays with a real guitar; verifies on the phone (Verify column). Only the owner turns a proposal into a decision. |
| **Lead** | the main Claude chat (Opus) | Plans, keeps the board, writes the code or the spec, reviews and merges PRs, deploys, reports to the owner. |
| **Dev** | Sonnet subagent, one per card, started by the lead | Builds from the lead's written spec on the card. Never merges, never starts other agents. |
| **QA** | a fresh subagent that did not write the work | Independent check before a release or a big change goes to Verify: plays it (bots, fake mic), screenshots, reads the diff. |
Workers start on Sonnet; Opus only for a need written on the card. At most one subagent per card. Never stop an agent mid-step.
- **No polling** (owner, 2026-12-21): no sleep-and-check loops and no frequent scheduled check-ins. Start a long run (the full test suite, a subagent) as **one background task and end the turn**; its completion wakes the session. A worker with only a run left to wait for commits, reports and ends. Every brief says so. Short retries of a few seconds (a server starting, a PR becoming mergeable) are fine. `tools/hooks/no_polling.py`, a Claude Code hook set in `.claude/settings.json`, refuses sleeps of 60 s or more and foreground wait loops.

## 2. The board (most important)
Every piece of work has a card in `kanban/cards/K-###.md`, managed with `kanban/kanban.py` (standard library): the **same code as the owner's other Kanban repo** (owner, 2026-12-20: "please use same code as Kanban as other repositories"), with only the lines marked `guitararcade:` changed (roles, types, links). The `kanban` skill has the mechanics.
- Columns: `backlog`, `ready`, `in-progress`, `review`, `verify`, `done`. WIP: lead 2, dev 1, qa 1 in progress.
- **Take a card before starting** (move to In progress; note the branch on the card). New work found along the way gets its own card; don't widen the one you're on.
- **Waiting on someone:** `kanban.py block K-### "owner: <the exact question>"`. Only the header field counts; a "blocked:" line in the notes is invisible (check fails on it). Keep working on something else.
- **Finished:** move to Review with the PR number (`pr: 12` in the card header). After merge and deploy, anything the owner should try on the guitar goes to **Verify** with what to try and the link; the owner's OK moves it to Done. Pure process or invisible work goes straight to Done.
- Notes are dated lines under `## Notes` (`- 2026-12-20 lead: …`), with results, numbers, the build commit and what was **not** tested.
- `kanban.py check` must pass (it also warns at the soft flow limits, e.g. more than 4 cards in Verify). `kanban/BOARD.md` and `kanban/board.html` are generated (`board`, `page`). A merge conflict in them is fixed by regenerating, never by hand. The board page is live on GitHub at https://mposey82.github.io/guitararcade/kanban/board.html (it updates with every merge) and carries the live links. The **pinned board** (https://claude.ai/artifact/8mBo3E6JCi2QHVSQhK4CDT, the same page with a database, as in the owner's other repo) is where the owner moves cards, approves, rejects and comments; republish it (`page`, then the Artifact) when a card goes to Verify and when the owner asks, and file the owner's actions with `kanban.py apply` at the start of each session (the kanban skill has the steps). The GitHub Pages copy is read-only.

## 3. Branches, commits, PRs, merging
- Branch per card from `main`: `claude/k###-<topic>`. Merge `main` in; never rebase or force-push shared branches.
- Commit messages start with the card: `[K-012] what changed`. The hook checks the card exists: `git config core.hooksPath tools/hooks` once per clone.
- Push at every finished step (idle containers are deleted). Open the PR early as a **draft**; mark it ready when done. One card per PR where possible; the PR body names the card and lists what was and wasn't tested.
- **Before merge:** `kanban.py check` passes; every page builds from source (`python3 tools/build_all.py`) and the built files in the PR match the build; the tests for what changed pass (`node tests/run.js`, suites in `tests/README.md`), with screenshots at 390×844 and 360×740 for visible changes.
- **A failing check stops the release** (30 December: one slipped through because tests and merge ran in one script). Run the tests first, read the result, then merge; release with `bash tools/ship.sh`, which stops at the first failure. Don't rely on `set -e` typed into a chat command: the shell ignored it on 31 December and a failing check was merged (K-085).
- **Who merges:** the lead, when the checks above pass and it has read the whole diff. It lists what it merged for the owner. Other agents never merge. Anything outside this repo (other repos, accounts, credits, sharing) needs the owner's own word.
- Merging to `main` deploys GitHub Pages; confirm the Pages run succeeded and give the owner the live link. **No Claude Artifacts for the games** (owner, 2026-12-20); the old ones are left as they are.

## 4. Code layout
- Sources live in `src/<app>/` (`arcade`, `hollowstring`, `hub`, `guide`), each with a `build.py` that runs from anywhere. `python3 tools/build_all.py` rebuilds every served page (`arcade/index.html`, `hollowstring/index.html`, `index.html`, `guide/index.html`); they are committed, and must match a fresh build. Never edit a built page by hand.
- **Every live page shows its version and last edit** (owner, 2026-12-29: "so I can at a glance know last edit"). `build_all.py` writes them from `src/versions.json`: the number goes up by one over `main` only when that page's content changed. Always build with `build_all.py`, never one app's `build.py` alone (it leaves the version out). Conflict in `versions.json`: take `main`'s and build again.
- `src/shared/` holds code and fonts used by several apps (`sync.js` cloud save). `src/vendor/` holds frozen earlier builds that the builds still take code from (`rpg1.html`, `rpg2.html`, `rpg2-game.js`, `rpg4.html`: chord templates, music theory, older Hollowstring parts); don't edit them, move what you need into `src/` instead.
- `src/cards/index.html` is the theory-cards app, served at `cards/` with cloud save added by its build. `src/guide/shots.js` regenerates the guide's screenshots into `data.json`.
- Each page is one self-contained HTML file. No CDN fonts or scripts that the mic page depends on.
- Read small: `grep -n` first, then read only the lines you need.
- Saves: every app keeps progress in localStorage under its own prefix (`ga-` arcade, `hollow` Hollowstring, `gtc` theory cards) and syncs through `src/shared/sync.js` (cloud save to the owner's private repo). Never ask for or print the token.

## 5. Talking to the owner
- **Accuracy over agreeableness.** Question assumptions, the owner's and your own. Say what wasn't verified. Never round, invent or fudge numbers; recount owner-facing numbers from the file or the run. Professional but upbeat.
- Show visuals before going further (screenshots, the GitHub link for anything with the mic).
- When the owner must decide, end with a numbered **Waiting on you** block: card id and title, what's decided, options with costs, a recommendation, what happens with no answer. Mirror each as a blocked card.
- Record each owner decision, in the owner's words, as a dated note on its card (and in §7 below if it's a lasting rule).
- No trademarked characters, names or look-alikes; Rocksmith's games are references, ours are our own takes.

## 6. Design rules for the games (learned with the owner)
**Layout and UI**
- The playing field is the point: **UI no more than a third of the screen** (aim 8–25%), and still legible. Check at 390 and 360 px wide; nothing may overflow the top bar.
- Results show as a **rim on the UI bars, not the stage**: green = on the beat, yellow = landed off the beat or imperfect, red = miss or wrong. The rim stays until the next action. No ✓/✗ marks, no red/green flashes in the play area.
- **Key colour** (`KCOL`, one per key pair) is the neutral accent: strike lines, highlights, home/root markers, chord tones. Resting UI borders stay dark so a green key colour is never mistaken for "good".
- Sprites scale with the screen (pixel art drawn at a multiple `z` of the floor or lane height); text drawn at full resolution with an outline.
- Every game shows top right what is asked (key pair and current chord; for the two games not on a beat, Lantern Catch and Bell Tower, the fret range or the bend), on a dark backing. Every game on a beat also shows beat dots top left, on a dark backing, and a count-in.
- **Your side and theirs never share a marker colour** (owner, 2026-12-22: "use a different color for bad guys, so it's super obvious"). Hollowstring battles: light blue for the hero whose turn it is, red for enemies.
- **A miss has a cost in Hollowstring** (owner, 2026-12-29: "In general should be some consequence for a miss"): green lands in full, yellow lands weakly, red lets one enemy strike that hero at once. First tries and Show me are never timed.
- Plain words on screen ("Strum softly", "Mute the A string: it was still ringing"), never codes.

**Music and teaching**
- Keys come in **pairs** (major home / relative minor home), counted **from home** in Roman numerals; the major/minor toggle changes which chord is I. Modes are the same notes with another home, and keep a land's or game's voice consistent.
- Progressions are **naturalistic**: templates with held chords, repeats ("1-3-3-5"), answer phrases that come home, tags; never a plain loop.
- Timing: notes or chords arrive with **more time than needed**, but often enough to play on the beat. Scoring: on the beat > on another beat > late. On-beat window = min(110 ms, 22% of a beat) × forgiving 1.45 / normal 1 / strict 0.7, after the player's synced latency.
- **Difficulty adapts both ways**: within a run (tempo climbs after a clean phrase, eases after misses) and between runs (Journeys). Missions come from the player's own weak spots, plus one new thing and one stretch.
- Scales games show the **whole shape** (box, diagonal or string) at all times, and offer ways to move up and down the neck.

**Mic and sound**
- Pitched backing through a **speaker breaks chord detection** (measured: a pad on the target chord fired 6/6 times on its own). With mic + speaker, play only an unpitched shaker and the count-in; the full band only on headphones or in tap mode. Ignore onsets the game itself caused (`selfHit`).
- **Extra audio never costs accuracy** (owner, 2026-12-20: "If lowers accuracy at all we drop the extra audio"). Music on the speaker plays **only when a round starts and ends** (a riff in the key during the count-in and a cadence on end screens, when nothing listens), subtle, softer in minor keys (owner, 2026-12-20: "only between rounds and when game starts"). No music while the game listens.
- **Sound effects** play only after a note or chord was recognized (owner: "only after my note was recognized like on the rpg"), never on misses or wrong notes, and are "distinctly not the chords": noise and tones above a 2.2 kHz high-pass, marked as the game's own sound. Every new effect is measured against chord and note detection at 1x and 3x before it ships.
- Detection limits found so far: power chords need their own two-note test; loudness needs a per-player calibration (soft and loud strums), not a fixed scale; harmonics at fret 12 sound the same as the fretted note.
- **The simulated guitar must match a real one** (K-049): `tests/arcade/wavs.py` follows values measured on the owner's guitar. A pass on made-up sounds proved nothing: the first legato rule passed there and failed on 35 of 47 real notes. When a real recording disagrees with the simulation, the recording is right.
- **Record mode** (K-070) puts the guitar and what the game heard in one file: they send themselves to the branch `recordings` of the owner's private saves repo (K-074, owner 2026-12-29: "I record and [then] you get recording and exactly what was going on"). At the start of each session, and when the owner says he played, run `tools/session_fetch.py` (read access only). A CHECK in its report is a lead to listen to, not a proven bug. Recordings are private and never enter this repo. `REC=1 node tests/run.js mic` runs a suite with recording on.
- Every feature that hears the guitar is tested with a **fake mic** (Chromium `--use-file-for-fake-audio-capture` with a generated WAV) as well as a bot, and the card says plainly that a real guitar was not tested until the owner has.

## 7. Owner decisions that stand
- December 2026 (date not recorded): test anything with the mic on the GitHub Pages link, not in an Artifact.
- 2026-12-20: the arcade covers all 11 Rocksmith Guitarcade skills, in our own style, not 1:1 copies.
- 2026-12-20: progress saves to a private GitHub repo (cloud save, option A), shared by every app on the site.
- 2026-12-20: adopt the standards of the owner's other repos here; the board is the most important part, to manage merges and PRs.
- 2026-12-20: "please use same code as Kanban as other repositories" (`kanban.py`, board page, hook and skill).
- 2026-12-20: "In the Kanban can you also put a link to the GitHub IO live links. No need to maintain the Claude artifact for the game at this point. Shuttle all through the GitHub."
- 2026-12-21: "make sure we adopt the rules […] we just wrote about polling on long tasks" (section 1, No polling).
- 2026-12-23: "Pass on some of these rule change improvements to our other leads" and, for this repo, "just edit the repo with rules" (section 8).

## 8. Nothing lost, nothing done twice
Owner, 2026-12-23, in another of their repos: "when we are discussing questions need to actively decide what we do with that not just discuss in the chat and forget". Adapted from that repo's rules.
- **Every point the owner raises gets a home the same day, a question included,** and the reply says which: something to try = a card with its question and done-when; a feature or a fix = a card; an answer a player needs = the field guide or the game's own text; a lasting rule = this file; nothing = say so, with the reason. A chat answer or a note on an unrelated card is not a home.
- **Once a session, compare** the owner's messages since the last one with the cards, and add what is missing.
- **Search before asking and before building:** the cards (done ones too), this file, `src/` and what the owner has sent. Never ask for something they gave already.
- **One owner per job:** before starting, check that no card, branch or open PR holds it. Pull before taking a card number, and push the card at once.
- **Done means opened and used the way the owner will:** the live page on a phone-size screen, its links, real taps and typed values. Passing tests alone are not enough. Say what was not tried. (An agent whose workspace can't reach github.io uses the built page from the same commit in a phone-size browser, confirms the Pages run for that commit succeeded, and says the live page itself was not opened.)
- **Nothing approved is dropped or postponed silently:** it goes back to the owner as a question.
- **Don't rule an idea out on an expectation.** Try it and show the result with its faults; stop early only for something plainly broken. This does not relax the measured mic and sound limits in section 6.
- **Anything the owner will want to see again gets a fixed link** (the board, a page on the site), not only an image in chat.
- **This repo and its site are public.** Before each push, check for private text: names, email addresses, tokens, employer or product names, anything from the owner's other projects, their names included (owner, 2026-12-25; write "the owner's other repo"). Look at what is not visible too: data embedded in a page, file names, and the metadata of images and PDFs.
