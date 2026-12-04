import soundfile as sf, numpy as np, json
b, _ = sf.read('FIGHT-PASS-1_BASE_from-5.1_no-bar-45_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav'); p, _ = sf.read('FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav')
O = 378000; S = int(3705053 * 160 / 147); Z = 84010 * 160 / 147
print('BASE samples', len(b), 'seconds %.4f' % (len(b) / 48000), '| PICKS samples', len(p), '| PICKS less the lead and the bar, samples: %.1f' % (len(p) - O - Z))
a = S - O - 48000
print('before the set-in point (from 5.1 to one second before it): largest difference of BASE against PICKS, of full scale:', float(np.abs(b[:a] - p[O:O + a]).max()))
i0 = S - O + 96000; seg = b[i0:i0 + 48000, 0]; j0 = i0 + O + int(round(Z)); c = [float(np.dot(seg, p[j0 + k:j0 + k + 48000, 0])) for k in range(-40, 41)]
print('two seconds after the set-in point: BASE lies against PICKS at a shift of', int(np.argmax(c)) - 40, 'samples from the reckoned one (bar of %.1f samples)' % Z)
i1 = len(b) - 5 * 48000; seg = b[i1:i1 + 48000, 0]; j1 = i1 + O + int(round(Z)); c = [float(np.dot(seg, p[j1 + k:j1 + k + 48000, 0])) for k in range(-40, 41)]
print('five seconds before the end: shift', int(np.argmax(c)) - 40, 'samples')
w = 480; e = lambda x, i: 10 * np.log10((x[i:i + w] ** 2).mean() + 1e-12)
j = S - O; print('BASE at the join (where the bar was), 10 ms windows before and after, dBFS:', [round(float(e(b, j + k * w)), 1) for k in range(-3, 3)], '| largest sample step across it:', round(float(np.abs(np.diff(b[j - 100:j + 100, 0])).max()), 4))
d = json.load(open('lay-base.json')); q = json.load(open('lay.json'))
sh = [round(x['seconds_of_cut'] - y['seconds_of_cut'], 3) for x, y in zip(q['table'], d['table'])]
print('rows moved earlier by (seconds): ', sorted(set(sh)), '| first row in BASE at', d['table'][0]['at'], d['table'][0]['seconds_of_cut'], '| first row after the dropped bar:', next((y['at'], y['seconds_of_cut']) for x, y in zip(q['table'], d['table']) if x['seconds_of_cut'] > 85.9))
