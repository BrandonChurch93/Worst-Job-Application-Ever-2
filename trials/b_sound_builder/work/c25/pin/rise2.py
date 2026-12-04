import json, sys, numpy as np, soundfile as sf
def rise2(m, n, spf=800):
    t = n * spf; b = m[max(0, t - 2880):max(1, t - 480)]; cs = np.r_[0, np.cumsum(m[t:t + 1920 + 1] ** 2)]
    a = max((cs[i + 960] - cs[i]) / 960 for i in range(0, max(1, len(cs) - 960), 48)); bb = (b ** 2).mean() if len(b) else 0
    return 10 * np.log10(a + 1e-12), 10 * np.log10(bb + 1e-12)
if __name__ == '__main__':
    x, sr = sf.read(sys.argv[1]); m = x[:, 0] if x.ndim > 1 else x; d = json.load(open(sys.argv[2])); bad = []; ok = 0
    for r in d['rows']:
        a, b = rise2(m, r['frame'])
        if a - b >= 6.02: ok += 1
        else: bad.append('%d %s %s after %.1f before %.1f rise %.1f' % (r['frame'], '+'.join(r['names']), r['kind'], a, b, a - b))
    print('blows', len(d['rows']), 'rise 2.0 times or more', ok, 'under', len(bad)); print('\n'.join(bad))
