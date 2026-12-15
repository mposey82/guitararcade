# Guitar arcade

Games you play with a real guitar through the microphone. One HTML file, no dependencies, no build step.

- Chord Blaster: strum the chord on a ship to shoot it down
- Lantern Catch: find the fret
- Night Drive: play a scale in time
- Bell Tower: bend up to pitch
- A tuner

## Run it

- Phone: the page must be served over https, or the browser will not offer the microphone. On GitHub Pages, go to Settings > Pages and deploy from the `main` branch, root folder.
- Computer: open `index.html` in Chrome.

Audio is analysed in the browser. It is never recorded or uploaded. Scores and settings stay in the browser (localStorage).

## How listening works

- Single notes and bends: normalised autocorrelation (McLeod pitch method), 2048 samples
- Chords: FFT (16384 points) folded into 12 pitch classes, compared with chord templates
- Noise gate: set from about 1 second of quiet when the mic turns on

Tested with synthesised guitar audio only. Real guitars, rooms and phone mics may need the thresholds in `listen` and `isChord` adjusted.
