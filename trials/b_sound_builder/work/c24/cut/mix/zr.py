import glob, numpy as np, soundfile as sf, json
L = json.load(open('../CUTLIST-laid-bd814772-step1Email-one-pinballTempo-on-faa5bc0f.json'))
for n in ('LAST-MIX_laid-bd814772-faa5bc0f_RIDER-line5-on-3194_STAND-IN-seat-and-two-blows', 'laid-bd814772-step1Email-one-pinballTempo-on_STAND-IN-seat-and-two-blows', 'a4eee659-wait'):
    f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % n)[0]; y, _ = sf.read(f, start=900 * 800, frames=300 * 800, dtype='float64'); z = np.abs(y).max(axis=1) == 0; i = np.nonzero(z)[0]; br = np.nonzero(np.diff(i) > 1)[0]; st = np.concatenate([[i[0]], i[br + 1]]); en = np.concatenate([i[br], [i[-1]]])
    print(n[:40], [(round(900 + a / 800, 2), round(900 + (b + 1) / 800, 2), round((b + 1 - a) / 48000, 2)) for a, b in zip(st, en) if b - a > 4800])
print('events 990 to 1140:', [(e['name'], e['frame']) for e in L['events'] if 990 <= e['frame'] <= 1140][:14])
J = json.load(open('one-LAST-MIX_laid-bd814772-faa5bc0f_RIDER-line5-on-3194_STAND-IN-seat-and-two-blows.json')); print('placed 990 to 1140:', [(p.get('cue') or p.get('id'), p['frame'], p.get('seconds')) for p in J['placed'] if 990 <= p['frame'] <= 1140][:10]); print('units', [(u['id'], u['first'], u['last']) for u in J['units']])
