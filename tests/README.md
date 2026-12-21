# Tests
`node tests/run.js` runs everything (about 12 minutes, mostly the mic suite playing in real time). `node tests/run.js scales pages` runs only those. It starts its own server, prints each result and exits with an error if anything fails. Needs Playwright with Chromium, and Python with numpy for `mic`.

| Suite | Checks |
|---|---|
| `scales` | 14 scales x 12 keys x 5 positions in the arcade, and the ones the theory cards have: right notes, no repeated pitch, playable frets |
| `pages` | all five pages at 390 and 360 px: no error, no sideways scroll, nothing loaded from another site |
| `menus` | every arcade menu follows the template (K-047); the top bar holds a 5-digit score and a combo (K-028) |
| `tips` | the first-time technique card (K-051): shows once, before the round, in every technique game and mode; the Journey still starts as a Journey; not in demos |
| `bots` | the bot plays every game for 12 s and must score |
| `mic` | generated plucks through a fake microphone: open strings, silence, and Stepping Stones' legato cases, 10 different takes each |

A **known limit** is a weakness we have written on a card. It does not fail the run, and the run says so if it starts passing. Results near a limit move a little between runs.
**Not covered:** a real guitar, a phone, chords through the mic, and Hollowstring beyond opening its page (`tests/hollowstring/` holds two older scripts with paths from before this repo; they don't run as they are).
