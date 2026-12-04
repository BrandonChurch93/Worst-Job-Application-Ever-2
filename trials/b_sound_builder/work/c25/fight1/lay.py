import json, hashlib, numpy as np, soundfile as sf, scipy.signal as ss
A = '/home/user/.perplexity/attachments/053d1375cc934b9dbb0016ca35d6a6cc/'
M = '/home/user/.perplexity/attachments/52cadce37113464bbe2a94b662d60a4b/map-55-bar-cut.json'
K = '/home/user/workspace/wjae/out/work/sound-trials/round3/src/audio/kept/'
SR = 48000
cues = json.load(open(A + 'cue-sheet-bars-and-beats.json')); m = json.load(open(M)); tab = json.load(open('sound-table.json'))['rows']
ats = {c['at'] for s in cues['scenes'] for c in s['cues']}
beat = m['meter']['beat_s']; bars = {b['bar']: b['t'] for b in m['bars']}
def when(at, six=0):
    plus = at.endswith('+'); B, b = at.rstrip('+').split('.')
    return bars[int(B)] + (int(b) - 1) * beat + (beat / 2 if plus else 0) + six * beat / 4
import os
BASE = os.environ.get('BASE') == '1'; ORIGIN = 7.875008; ZS = 84010 / 44100; SETIN = 3705053 / 44100
if BASE:
    x, sr = sf.read('../cut54/arranged.wav'); assert sr == 44100 and len(x) == 4589364
    tr = ss.resample_poly(x, 160, 147, axis=0)[int(round(ORIGIN * SR)):]; N = len(tr)
    when55 = when; when = lambda at, six=0: when55(at, six) - round(ORIGIN * SR) / SR - (ZS if when55(at, six) > SETIN else 0)
else:
    x, sr = sf.read('../CUT-TRACK_55-bars_UNHEARD.wav'); assert sr == 44100
    tr = ss.resample_poly(x, 160, 147, axis=0); N = len(tr)
hits = np.zeros((N, 2)); rep = []; bad = []
def load(n, cut):
    y, r = sf.read(K + n + '.wav'); assert r == SR, (n, r)
    if y.ndim == 1: y = np.stack([y, y], 1)
    if cut:
        y = y[:int(cut * SR)].copy(); f = int(0.08 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
    return y
for r in tab:
    at = r['at']; t = when(at, r['sixteenths_after']); B = int(at.split('.')[0]); t55 = when55(at, r['sixteenths_after']) if BASE else t
    if at not in ats: bad.append(('not a row of the cue sheet', at))
    if B in (20, 33) or 83.5 < t55 < 85.97 or B < 5: bad.append(('in a bar ruled empty', at))
    y = load(r['sound'], r['cut_s']) * 10 ** (r['gain_db'] / 20); i = int(round(t * SR)); n = min(len(y), N - i); hits[i:i + n] += y[:n]
    w = int(0.1 * SR); lh = 10 * np.log10((hits[i:i + w] ** 2).mean() + 1e-12); lt = 10 * np.log10((tr[i:i + w] ** 2).mean() + 1e-12)
    rep.append({'at': at, 'sixteenths_after': r['sixteenths_after'], 'seconds_of_cut': round(t, 3), 'sound': r['sound'], 'gain_db': r['gain_db'], 'seconds_laid': round(n / SR, 3), 'sound_first_0.1s_dBFS': round(float(lh), 1), 'track_same_0.1s_dBFS': round(float(lt), 1), 'what': r['what']})
for r in rep:
    i = int(round(r['seconds_of_cut'] * SR)); r['sound_first_0.1s_dBFS'] = round(float(10 * np.log10((hits[i:i + 4800] ** 2).mean() + 1e-12)), 1)
pk = lambda a: round(float(20 * np.log10(np.abs(a).max() + 1e-12)), 2)
mix = tr + hits; trim = 10 ** (json.load(open('lay.json'))['trim_dB on all three files'] / 20) if BASE else min(1.0, 10 ** (-1 / 20) / np.abs(mix).max())
names = {'track': 'FIGHT-PASS-1_TRACK-ALONE_55-bars_48k_UNHEARD.wav', 'hits': 'FIGHT-PASS-1_OUR-SOUNDS-ALONE_48k_UNHEARD.wav', 'sum': 'FIGHT-PASS-1_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav'}
if BASE: names = {k: 'FIGHT-PASS-1_BASE_from-5.1_no-bar-45_%s_48k_UNHEARD.wav' % w for k, w in (('track', 'TRACK-ALONE'), ('hits', 'OUR-SOUNDS-ALONE'), ('sum', 'TRACK-AND-OUR-SOUNDS'))}
sf.write(names['track'], tr * trim, SR, subtype='PCM_16'); sf.write(names['hits'], hits * trim, SR, subtype='PCM_16'); sf.write(names['sum'], mix * trim, SR, subtype='PCM_16')
out = {'rows': len(rep), 'samples': N, 'seconds': round(N / SR, 4), 'faults': bad, 'peak_dBFS before trim: track, sounds, sum': [pk(tr), pk(hits), pk(mix)], 'trim_dB on all three files': round(float(20 * np.log10(trim)), 2),
       'sounds used': sorted({r['sound'] for r in rep}), 'files': {k: {'name': v, 'sha256': hashlib.sha256(open(v, 'rb').read()).hexdigest()} for k, v in names.items()}, 'table': rep}
out['peak_dBFS of the sum as written'] = pk(mix * trim)
json.dump(out, open('lay-base.json' if BASE else 'lay.json', 'w'), indent=1)
for k, v in out.items():
    if k != 'table': print(k, ':', v)
d = [r['sound_first_0.1s_dBFS'] - r['track_same_0.1s_dBFS'] for r in rep]
print('our sound against the track in the first 0.1 s of each row, dB: lowest, middle, highest :', round(min(d), 1), round(float(np.median(d)), 1), round(max(d), 1))
print('rows where our sound is more than 6 dB over the track :', [(r['at'], round(r['sound_first_0.1s_dBFS'] - r['track_same_0.1s_dBFS'], 1)) for r in rep if r['sound_first_0.1s_dBFS'] - r['track_same_0.1s_dBFS'] > 6])
