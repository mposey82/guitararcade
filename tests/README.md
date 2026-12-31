# Tests
`node tests/run.js` runs everything (about 20 minutes, mostly the mic suites playing in real time). `node tests/run.js scales pages` runs only those. It starts its own server, prints each result and exits with an error if anything fails. `node tests/run.js journey` plays Hollowstring from Begin to the ending (about 6 minutes; monsters at 1 health, cave mazes skipped). Needs Playwright with Chromium, and Python with numpy for `mic` and `chords`.

| Suite | Checks |
|---|---|
| `scales` | 14 scales x 12 keys x 5 positions in the arcade, and the ones the theory cards have: right notes, no repeated pitch, playable frets |
| `pages` | all five pages at 390 and 360 px: no error, no sideways scroll, nothing loaded from another site |
| `menus` | every arcade menu follows the template (K-047); the top bar holds a 5-digit score and a combo (K-028) |
| `tips` | the first-time technique card (K-051): shows once, before the round, in every technique game and mode; the Journey still starts as a Journey; not in demos |
| `hollow` | Hollowstring: a bot plays a new game to its first battle, wins, loses, saves, visits the town, meets every monster; all 84 chords have the right notes |
| `bots` | the bot plays every game for 12 s and must score |
| `chords` | generated strums through a fake microphone: 14 chords heard and not mistaken; Chord Blaster end to end; the mic recovers when you play while it starts (K-054) |
| `strums` | the arcade by ear (K-063): strums 1 to 5 a second all heard, damped and ringing; its own sound effects through a speaker never counted, in 8 games; again with the game looking at the mic only 20 times a second |
| `hollowmic` | Hollowstring by ear (K-059): a generated guitar plays into its mic on cue: right, wrong, silent and ringing chords, combos, strums 1 to 5 a second, Ondra's strikes, Pell's Mend, with and without speaker leak |
| `mic` | generated plucks through a fake microphone: open strings, silence, and Stepping Stones' legato cases, 10 different takes each |

A **known limit** is a weakness we have written on a card. It does not fail the run, and the run says so if it starts passing. Results near a limit move a little between runs.
**Not covered:** a real guitar, a phone, and Hollowstring's scales, timed runs and Legato by ear (`tests/hollowstring/` holds two older scripts with paths from before this repo; they don't run as they are).

`record` (K-070, K-072): Record mode; needs ffmpeg. `robust` (K-061): two devices, no connection, a lost microphone. `REC=1` before any suite runs it with recording on.
`builder` (K-076): the Chord builder in the theory cards.

- `bosses` (K-081, K-082): every Hollowstring boss has its own drawing; its move is answered rightly, wrongly and not at all by a tapping bot. About 6 minutes.
- `bossmic` (K-082): the moves answered by the simulated guitar, with and without speaker leak. About 3 minutes.
- `story` (K-087): every line of the Hollowstring story and both endings, at two phone sizes; the scarf and the ending agree.
