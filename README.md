# Guitar games

- `/` links to every game
- `/arcade/` Guitar arcade: four microphone mini-games and a tuner
- `/hollowstring/` Hollowstring: a JRPG on the circle of fifths, with chord families as spells and progressions as combos

Plain HTML files with no build step. To host on GitHub Pages, go to Settings > Pages and deploy from `main`, root folder. The microphone needs the https address.

Audio is analysed in the browser. It is never recorded or uploaded. Scores and saves stay in the browser.

Guitar detection has been tested with synthesised audio only. The thresholds are in `listen` and `isChord`.

Title font: Silkscreen, SIL Open Font License (see `arcade/FONT-LICENSE.txt`).


## Working on it
Rules, roles and the board: `AGENTS.md` and `kanban/BOARD.md`. Sources are in `src/`; rebuild with `python3 tools/build_all.py`. Enable the commit hook once per clone: `git config core.hooksPath tools/hooks`.
