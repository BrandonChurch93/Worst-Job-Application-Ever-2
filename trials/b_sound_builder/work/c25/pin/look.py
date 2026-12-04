import numpy as np, soundfile as sf, scipy.signal as ss
K = '/home/user/workspace/wjae/out/work/sound-trials/round3/src/audio/kept/'
def env(n, ms):
    x, sr = sf.read(K + n + '.wav'); w = int(sr * ms / 1000); m = len(x) // w
    return 10 * np.log10((x[:m * w].reshape(m, w) ** 2).mean(1) + 1e-12)
for n in ('ramp-roll', 'tube-run', 'spiral', 'carpet-roll', 'page-turn', 'keys-shuffle', 'spinner'):
    print(n, '50 ms:', ' '.join('%.0f' % v for v in env(n, 50)))
for n in ('crank-turn', 'plunger', 'date-miss', 'lever-pull'):
    x, sr = sf.read(K + n + '.wav'); e = np.abs(x); w = int(sr * 0.004); s = np.convolve(e, np.ones(w) / w, 'same')
    pk, _ = ss.find_peaks(s, height=s.max() * 0.25, distance=int(sr * 0.015))
    print(n, 'peaks at ms:', [int(p / sr * 1000) for p in pk], 'rel:', [round(float(s[p] / s.max()), 2) for p in pk])
    print(n, '20 ms:', ' '.join('%.0f' % v for v in env(n, 20)))
