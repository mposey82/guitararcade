# Guitar-like test recordings (Karplus-Strong plucks, 48 kHz mono) for the mic suite: python3 wavs.py <folder>. Needs numpy. Same seed, same files.
import sys, os, wave, numpy as np
OUT, FS, P = sys.argv[1], 48000, .5   # P: how hard the pick is
rng = np.random.default_rng(7)
def pluck(m, dur, amp):
    N = max(2, int(round(FS / (440 * 2 ** ((m - 69) / 12)) - .5))); buf = rng.uniform(-1, 1, N); out = np.empty(int(dur * FS)); i = 0
    for n in range(len(out)):
        j = (i + 1) % N; out[n] = buf[i]; buf[i] = .9993 * .5 * (buf[i] + buf[j]); i = j
    return out * amp / np.max(np.abs(out[:FS // 20]))
def click(a):
    n = int(FS * .003); return rng.uniform(-1, 1, n) * np.exp(-np.arange(n) / (n / 3)) * a
def render(total, notes):
    """notes: (start s, midi, loudness, click, end s or None)"""
    y = np.zeros(int(total * FS))
    for t, m, a, c, end in notes:
        x = pluck(m, (end or total - 1) - t, a)
        if end: k = int(.008 * FS); x[-k:] *= np.linspace(1, 0, k)
        if c: z = click(c); x[:len(z)] += z
        i = int(t * FS); y[i:i + len(x)] += x[:len(y) - i]
    return y
def make(name, total, notes, takes=1):
    """takes: the same phrase played again with different string noise, because one lucky pluck proves nothing"""
    y = np.concatenate([render(total, notes) for _ in range(takes)])
    w = wave.open(os.path.join(OUT, name + '.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(FS)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
B0, B3, B5, T = 59, 62, 64, 1.5       # B string: open, fret 3, fret 5
pick = (T, B3, P, 0, 2.3)
make('silence', 4, [])
make('strings', 10, [(1 + 1.4 * i, m, P, P * .3, 2.2 + 1.4 * i) for i, m in enumerate([40, 45, 50, 55, 59, 64])])
make('pull_soft', 6, [pick, (2.3, B0, P * .3, P * .15, None)], 10)
make('pull_loud', 6, [pick, (2.3, B0, P * .6, P * .3, None)], 10)
make('repick_low', 6, [pick, (2.3, B0, P, P * .6, None)], 10)
make('hammer', 6, [pick, (2.3, B5, P * .45, P * .05, None)], 10)
make('repick_high', 6, [pick, (2.3, B5, P, P * .6, None)], 10)
make('trill', 6, [(T, B3, P, 0, 1.75), (1.75, B5, P * .45, P * .05, 2.0), (2.0, B3, P * .4, P * .2, 2.25), (2.25, B5, P * .45, P * .05, 2.5), (2.5, B3, P * .4, P * .2, None)], 10)
make('died', 6, [(T, B3, P, 0, 1.9)], 10)
# ---- chords: every string plucked 12 ms after the last, like a downstrum. Shapes are written out by hand, low E first.
OPEN = [40, 45, 50, 55, 59, 64]
SHAPES = {'Gmaj': '320003', 'Cmaj': 'x32010', 'Dmaj': 'xx0232', 'Amaj': 'x02220', 'Emaj': '022100', 'Fmaj': '133211', 'Emin': '022000', 'Amin': 'x02210', 'Dmin': 'xx0231', 'E5': '022xxx', 'A5': 'x022xx', 'G5': '355xxx', 'C5': 'x355xx', 'D5': 'x577xx'}
for name, sh in SHAPES.items():
    make('ch_' + name, 2.6, [(.3 + .012 * k, OPEN[s] + int(f), .16, .05, 2.3) for k, (s, f) in enumerate((s, f) for s, f in enumerate(sh) if f != 'x')], 4)
