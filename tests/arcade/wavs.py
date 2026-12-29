# Guitar-like test recordings (Karplus-Strong plucks, 48 kHz mono) for the mic suite: python3 wavs.py <folder>. Needs numpy. Same seed, same files.
import sys, os, wave, numpy as np
OUT, FS, P = sys.argv[1], 48000, .5   # P: how hard the pick is
rng = np.random.default_rng(7)
def pluck(m, dur, amp, soft=0):
    N = max(2, int(round(FS / (440 * 2 ** ((m - 69) / 12)) - .5))); buf = rng.uniform(-1, 1, N)
    if soft:   # K-049: how round the wave starts, as a share of it: a fretting finger .2, a real pick DULL
        w = max(3, int(N * soft)) | 1
        for _ in range(3): buf = np.convolve(np.concatenate([buf[-(w // 2):], buf, buf[:w // 2]]), np.ones(w) / w, 'valid')
        buf -= buf.mean()
    out = np.empty(int(dur * FS)); i = 0
    for n in range(len(out)):
        j = (i + 1) % N; out[n] = buf[i]; buf[i] = .9993 * .5 * (buf[i] + buf[j]); i = j
    return out * amp / np.max(np.abs(out[:FS // 20]))
def click(a):
    n = int(FS * .003); return rng.uniform(-1, 1, n) * np.exp(-np.arange(n) / (n / 3)) * a
def render(total, notes, room=0):
    """notes: (start s, midi, loudness, click, end s or None, how round it starts: HAND or DULL); room: hiss"""
    y = rng.normal(0, room, int(total * FS)) if room else np.zeros(int(total * FS))
    for t, m, a, c, end, *soft in notes:
        x = pluck(m, (end or total - 1) - t, a, soft[0] if soft else 0)
        if soft and soft[0] == HAND: k = int(.008 * FS); x[:k] *= np.linspace(0, 1, k)
        if end: k = int(.008 * FS); x[-k:] *= np.linspace(1, 0, k)
        if c: z = click(c); x[:len(z)] += z
        i = int(t * FS); y[i:i + len(x)] += x[:len(y) - i]
    return y
def make(name, total, notes, takes=1, room=0):
    """takes: the same phrase played again with different string noise, because one lucky pluck proves nothing"""
    y = np.concatenate([render(total, notes, room) for _ in range(takes)])
    w = wave.open(os.path.join(OUT, name + '.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(FS)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
HAND, DULL = .2, .025
PULL = .035   # the click of a strong pull-off
B0, B3, B5, T = 59, 62, 64, 1.5       # B string: open, fret 3, fret 5
pick = (T, B3, P, 0, 2.3)
make('silence', 4, [])
make('strings', 10, [(1 + 1.4 * i, m, P, P * .3, 2.2 + 1.4 * i) for i, m in enumerate([40, 45, 50, 55, 59, 64])])
# K-049: these follow a real electric guitar (owner's recording, 2026-12-28, measured in the game). Median jump of the high frequencies at the start of the note:
# pick 9x, quick pick on a ringing string 11x, pull-off 5x, pull-off to open 1.8x, hammer-on 1.1x. Before that they were guesses: a hammer-on jumped 250x.
R = .0008
PK = (T, B3, P, 0, 2.3, DULL)
make('pull_soft', 6, [PK, (2.3, B0, P * .3, 0, None, HAND)], 10, R)
make('pull_loud', 6, [PK, (2.3, B0, P * .7, PULL, None, HAND)], 10, R)
make('repick_low', 6, [PK, (2.3, B0, P * .4, .06, None, DULL)], 10, R)
make('hammer', 6, [PK, (2.3, B5, P * .35, 0, None, HAND)], 10, R)
make('repick_high', 6, [PK, (2.3, B5, P * .4, 0, None, DULL)], 10, R)
make('repick_gap', 6, [(T, B3, P, 0, 2.2, DULL), (2.3, B5, P * .7, 0, None, DULL)], 10, R)
make('trill', 6, [(T, B3, P, 0, 1.75, DULL), (1.75, B5, P * .45, 0, 2.0, HAND), (2.0, B3, P * .4, PULL * .5, 2.25, HAND), (2.25, B5, P * .35, 0, 2.5, HAND), (2.5, B3, P * .3, PULL * .5, None, HAND)], 10, R)
make('died', 6, [(T, B3, P, 0, 1.9)], 10)
# ---- chords: every string plucked 12 ms after the last, like a downstrum. Shapes are written out by hand, low E first.
OPEN = [40, 45, 50, 55, 59, 64]
SHAPES = {'Gmaj': '320003', 'Cmaj': 'x32010', 'Dmaj': 'xx0232', 'Amaj': 'x02220', 'Emaj': '022100', 'Fmaj': '133211', 'Emin': '022000', 'Amin': 'x02210', 'Dmin': 'xx0231', 'E5': '022xxx', 'A5': 'x022xx', 'G5': '355xxx', 'C5': 'x355xx', 'D5': 'x577xx'}
for name, sh in SHAPES.items():
    make('ch_' + name, 2.6, [(.3 + .012 * k, OPEN[s] + int(f), .16, .05, 2.3) for k, (s, f) in enumerate((s, f) for s, f in enumerate(sh) if f != 'x')], 4)
