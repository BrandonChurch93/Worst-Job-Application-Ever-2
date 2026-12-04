import json, sys, glob, collections
import numpy as np, soundfile as sf
N = sys.argv[1]; LIST = sys.argv[2]; SR = 48000; SPF = 800
db = lambda p: round(10 * np.log10(max(float(p), 1e-20)), 1)
pk = lambda y: round(20 * np.log10(max(float(np.abs(y).max()), 1e-12)), 1)
def rd(f, a, b): return sf.read(f, start=int(a * SPF), frames=int((b - a) * SPF), dtype='float64')[0]
def lv(y): return db((y ** 2).sum(axis=1).mean())
F = glob.glob('ONE-SOUND-FILE_%s_*.flac' % N)[0]; MU = glob.glob('MUSIC-ONLY_*_%s_*.flac' % N)[0]; NA = __import__('os').environ.get('NARR') or glob.glob('NARRATOR-ONLY_*_a4eee659-wait_*.flac')[0]
J = json.load(open('one-%s.json' % N)); L = json.load(open(LIST)); out = {}
n = rd(NA, 0, 13924); a = np.abs(n).max(axis=1) > 1e-4; idx = np.nonzero(a)[0]
spans = []; s = idx[0]; p = idx[0]
for i in idx[1:]:
    if i - p > SR * 0.75: spans.append((round(s / SPF, 1), round(p / SPF, 1))); s = i
    p = i
spans.append((round(s / SPF, 1), round(p / SPF, 1))); out['voiceSpansFramesOver0p0001GapsUnder750msJoined'] = spans
out['linesLaid'] = [(p['id'], p['frame'], p['seconds'], round(p['frame'] + p['seconds'] * 60, 1)) for p in J['placed'] if p['kind'] == 'line']
out['units'] = [(u['id'], u['first'], u['last']) for u in J['units']]
names = collections.Counter(e['name'] for e in L['events']); out['eventNamesWithKeyOrFieldOrType'] = {k: v for k, v in names.items() if any(w in k for w in ('key', 'field', 'type', 'entry', 'input', 'checkbox', 'char'))}
def under(fr): return [sp for sp in spans if sp[0] <= fr <= sp[1]]
ent = [e for e in L['events'] if e['name'] in ('key-press', 'field-done', 'checkbox') or 'field' in e['name'] or 'type' in e['name']]
out['entryEventsUnderAVoiceSpan'] = [(e['name'], e['frame']) for e in ent if under(e['frame'])]
out['entryEventsFirstLastByName'] = {k: (min(e['frame'] for e in ent if e['name'] == k), max(e['frame'] for e in ent if e['name'] == k), sum(1 for e in ent if e['name'] == k)) for k in set(e['name'] for e in ent)}
m = rd(MU, 0, 13924); ma = np.abs(m).max(axis=1); nz = np.nonzero(ma > 0)[0]; o60 = np.nonzero(ma > 1e-3)[0]
out['music'] = dict(firstSampleWithAnySoundFrame=round(nz[0] / SPF, 2), lastFrame=round(nz[-1] / SPF, 2), firstOver60dBUnderFullScaleFrame=round(o60[0] / SPF, 2), lastOver60Frame=round(o60[-1] / SPF, 2))
z = ma == 0; runs = []; i = nz[0]
zi = np.nonzero(z[nz[0]:nz[-1]])[0] + nz[0]
if len(zi):
    br = np.nonzero(np.diff(zi) > 1)[0]; st = np.concatenate([[zi[0]], zi[br + 1]]); en = np.concatenate([zi[br], [zi[-1]]])
    runs = [(round(s0 / SPF, 2), round(e0 / SPF, 2)) for s0, e0 in zip(st, en) if e0 - s0 > SR * 0.2]
out['music']['silentRunsOver200msInsideIt'] = runs
g = J['gainDb']
def seg(a0, b0): y = rd(F, a0, b0); mm = m[int(a0 * SPF):int(b0 * SPF)]; return dict(fileLevelDb=lv(y), filePeakDbfs=pk(y), trackLayerBeforeMasterDb=lv(mm), trackLayerPeakDbfs=pk(mm))
out['finish'] = {'400 ms before the cut (12082 to 12106)': seg(12082, 12106), 'gap before S (12106.1 to 12121)': seg(12106.1, 12121), 'the gap, S (12121 to 12362)': seg(12121, 12362), 'last 400 ms before the fire (12338 to 12362)': seg(12338, 12362), 'first 400 ms of the blast (12362 to 12386)': seg(12362, 12386), 'first second of the blast (12362 to 12422)': seg(12362, 12422), 'return to the walk (12362 to 12594)': seg(12362, 12594), 'the walk on (12594 to 12654)': seg(12594, 12654)}
out['finishCues'] = [(p['cue'], p['frame']) for p in J['placed'] if p['kind'] == 'cue' and 12100 <= p['frame'] <= 12660]
y = rd(F, 0, 13924); w = int(SR * 0.4); c = np.concatenate([[0], np.cumsum((y ** 2).sum(axis=1))]); pw = (c[w:] - c[:-w]) / w
out['file'] = dict(masterGainDb=g, lufs=J['lufs'], truePeakDb=J['truePeakDb'], wholeLevelDb=lv(y), peakDbfs=pk(y), peakFrame=round(int(np.argmax(np.abs(y).max(axis=1))) / SPF, 1), loudest400msDb=db(pw.max()), loudest400msFromFrame=round(int(np.argmax(pw)) / SPF, 1), samplesAtOrOverFullScale=int((np.abs(y) >= 0.9999).sum()))
ya = np.abs(y).max(axis=1) == 0; zi = np.nonzero(ya)[0]; br = np.nonzero(np.diff(zi) > 1)[0]; st = np.concatenate([[zi[0]], zi[br + 1]]); en = np.concatenate([zi[br], [zi[-1]]])
out['digitalSilenceRunsOverOneSecondInTheFile'] = [(round(s0 / SPF, 1), round(e0 / SPF, 1), round((e0 - s0) / SR, 2)) for s0, e0 in zip(st, en) if e0 - s0 > SR]
out['unitLevels'] = {u['id']: dict(levelDb=lv(y[u['first'] * SPF:(u['last'] + 1) * SPF]), peakDbfs=pk(y[u['first'] * SPF:(u['last'] + 1) * SPF])) for u in J['units']}
json.dump(out, open('PREVIEW-CHECK_%s.json' % N, 'w'), indent=1)
for k, v in out.items(): print(k, json.dumps(v))
