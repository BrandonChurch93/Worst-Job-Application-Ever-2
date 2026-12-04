import numpy as np, soundfile as sf, itertools
x, sr = sf.read('PINBALL-SEQ-1_LAY-3_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.wav'); x = x[:, 0]
A = np.array([4.6, 2.6, 1.0, 4.0, 1.0]); Q = (249, 255, 260, 265, 269); best = []
def win(ms, off=0):
    n = int(sr * ms / 1000); y = x[off:]; m = len(y) // n; return 10 * np.log10((y[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12), n
for ms in (5, 10):
    w, n = win(ms)
    for pk0, pk1, lo, hi, stat in itertools.product((0, -1), (1, 2, 3, 4, 7), (3, 4, 6, 8, 10, 12, 20), (3, 4, 6, 8, 10, 12, 17, 20), ('median', 'median-ex', 'mean-ex')):
        r = []
        for q in Q:
            i = q * 800 // n; p = w[i + pk0:i + pk0 + pk1].max(); a = w[i - lo:i + hi]; ex = np.r_[w[i - lo:i + pk0], w[i + pk0 + pk1:i + hi]]
            ref = np.median(a) if stat == 'median' else np.median(ex) if stat == 'median-ex' else 10 * np.log10(np.mean(10 ** (ex / 10)))
            r.append(p - ref)
        r = np.array(r); best.append((float(np.abs(r - A).max()), ms, pk0, pk1, lo, hi, stat, [round(float(v), 1) for v in r]))
best.sort(key=lambda b: b[0])
for b in best[:8]: print(b)
