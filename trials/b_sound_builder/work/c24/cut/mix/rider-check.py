import json, sys, glob, collections, hashlib
import numpy as np, soundfile as sf
N, FIRSTN, LIST, LIST0 = sys.argv[1:5]; SR = 48000; SPF = 800
db = lambda p: round(10 * np.log10(max(float(p), 1e-20)), 1)
def win(o, ms=400):
    w = int(SR * ms / 1000); c = np.concatenate([[0], np.cumsum((o ** 2).sum(axis=1))]); return (c[w:] - c[:-w]) / w
A, B = 3150, 3560
full, sr = sf.read('pre-film-layer-%s.wav' % N, start=A * SPF, frames=(B - A) * SPF, dtype='float64'); assert sr == SR
nov, _ = sf.read('pre-novoice-rider.wav', start=A * SPF, frames=(B - A) * SPF, dtype='float64')
vall = full - nov; C5 = (3180 - A) * SPF; v = vall.copy(); v[:C5] = 0; va = np.abs(v).max(axis=1); nz = np.nonzero(va > 1e-6)[0]; o60 = np.nonzero(va > 1e-3)[0]
out = dict(what='line 5 (line.pinball.seal.0) in the last mix, measured on the layers before the master: voice = the film layer less the same render without the voices; frames at 60 a second, sample 0 is frame 0')
L = json.load(open(LIST)); L0 = json.load(open(LIST0)); l5 = [l for l in L['lines'] if l['id'] == 'line.pinball.seal.0'][0]; l50 = [l for l in L0['lines'] if l['id'] == 'line.pinball.seal.0'][0]
out['listFirstFrame'] = dict(riderList=l5['first'], listThatCounts=l50['first'])
out['voice'] = dict(firstSampleWithAnySound=int(nz[0] + A * SPF), firstFrame=round(A + nz[0] / SPF, 3), lastSampleWithAnySound=int(nz[-1] + A * SPF), lastFrame=round(A + nz[-1] / SPF, 3), firstOver60dBUnderFullScaleFrame=round(A + o60[0] / SPF, 3), lastOver60dBUnderFullScaleFrame=round(A + o60[-1] / SPF, 3), takeSeconds=4.047, takeEndFrame=round(l5['first'] + 4.047 * 60, 2), samplesWithAnySoundFrom3180ToBefore3194=int((va[:(3194 - A) * SPF] > 1e-6).sum()), line3LastSampleWithAnySoundFrame=round(A + np.nonzero(np.abs(vall[:C5]).max(axis=1) > 1e-6)[0][-1] / SPF, 3), samplesWithAnySoundFromFrame3438On=int((va[(3438 - A) * SPF:] > 1e-6).sum()), largestSampleFromFrame3438On=float(va[(3438 - A) * SPF:].max()))
idx = [0.03, 0.685, 1.836, 2.662]; out['indexOfTheTake'] = dict(startsSeconds=idx, startsAsFilmFrames=[round(l5['first'] + s * 60, 1) for s in idx], holdEndSeconds=4.017, holdEndFrame=round(l5['first'] + 4.017 * 60, 1), was=dict(startsAsFilmFrames=[round(l50['first'] + s * 60, 1) for s in idx], holdEndFrame=round(l50['first'] + 4.017 * 60, 1)))
a, b = nz[0], nz[-1] + 1; pv, pr = win(v[a:b]), win(nov[a:b]); d = 10 * np.log10(np.maximum(pv, 1e-20)) - 10 * np.log10(np.maximum(pr, 1e-20)); ok = 10 * np.log10(np.maximum(pv, 1e-20)) >= 10 * np.log10(pv.max()) - 10; i = int(np.argmin(np.where(ok, d, 1e9)))
out['levelsBeforeTheMaster'] = dict(voiceDb=db((v[a:b] ** 2).sum(axis=1).mean()), restDb=db((nov[a:b] ** 2).sum(axis=1).mean()), voiceOverRestDb=round(db((v[a:b] ** 2).sum(axis=1).mean()) - db((nov[a:b] ** 2).sum(axis=1).mean()), 1), worst400msVoiceOverRestDb=round(float(d[i]), 1), worst400msFromFrame=round(A + (a + i) / SPF, 1), restLoudest400msDb=db(pr.max()), restLoudest400msFromFrame=round(A + (a + int(np.argmax(pr))) / SPF, 1))
J = json.load(open('one-%s.json' % N)); J0 = json.load(open('one-%s.json' % FIRSTN)); f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % N)[0]; f0 = glob.glob('ONE-SOUND-FILE_%s_*.flac' % FIRSTN)[0]
y, _ = sf.read(f, start=A * SPF, frames=(B - A) * SPF, dtype='float64'); y0, _ = sf.read(f0, start=A * SPF, frames=(B - A) * SPF, dtype='float64')
sh = (l50['first'] - l5['first']) * SPF; v0 = np.zeros_like(v); v0[sh:] = v[:-sh]; v0[:C5] += vall[:C5]
r0 = y0 / 10 ** (J0['gainDb'] / 20) - v0; a0, b0 = a + sh, b + sh; pv0, pr0 = win(v0[a0:b0]), win(r0[a0:b0]); d0 = 10 * np.log10(np.maximum(pv0, 1e-20)) - 10 * np.log10(np.maximum(pr0, 1e-20)); ok0 = 10 * np.log10(np.maximum(pv0, 1e-20)) >= 10 * np.log10(pv0.max()) - 10; i0 = int(np.argmin(np.where(ok0, d0, 1e9)))
out['firstLayForComparison'] = dict(how='the first lay less its master gain, less the same voice 28 frames later; not exact at the peaks the master holds', restDb=db((r0[a0:b0] ** 2).sum(axis=1).mean()), voiceOverRestDb=round(db((v0[a0:b0] ** 2).sum(axis=1).mean()) - db((r0[a0:b0] ** 2).sum(axis=1).mean()), 1), worst400msVoiceOverRestDb=round(float(d0[i0]), 1), worst400msFromFrame=round(A + (a0 + i0) / SPF, 1))
dd = np.abs(y / 10 ** (J['gainDb'] / 20) - y0 / 10 ** (J0['gainDb'] / 20)).max(axis=1); k = np.nonzero(dd > 0.002)[0]
out['whereTheLastMixDiffersFromTheFirstLay'] = dict(window='frames %d to %d read' % (A, B), firstFrameDifferingByMoreThan0p002=round(A + k[0] / SPF, 2), lastFrame=round(A + k[-1] / SPF, 2), masterGainDb=dict(lastMix=J['gainDb'], firstLay=J0['gainDb']), lufs=dict(lastMix=J['lufs'], firstLay=J0['lufs']), truePeakDb=dict(lastMix=J['truePeakDb'], firstLay=J0['truePeakDb']))
rr = np.abs((y / 10 ** (J['gainDb'] / 20) - vall) - r0).max(axis=1); k2 = np.nonzero(rr > 0.002)[0]
out['whereAllButTheVoiceDiffers'] = dict(what='the lowering of the effects under the line moved with the line (the mixer\'s own 8 dB, attack 0.08 s, release 0.3 s)', firstFrame=round(A + k2[0] / SPF, 2) if len(k2) else None, lastFrame=round(A + k2[-1] / SPF, 2) if len(k2) else None, loweringEndsByTheMixersValuesFrame=round(l5['first'] + 4.047 * 60 + 18, 2))
def under(Lx, a1, b1): return dict(collections.Counter(e['name'] for e in Lx['events'] if a1 <= e['frame'] < b1))
out['listEventsUnderTheLine'] = dict(now_3194_to_3437=under(L, 3194, 3437), firstLay_3222_to_3465=under(L0, 3222, 3465), inTheReveal_3438_to_3465=under(L0, 3438, 3465))
out['cuesLaidUnderTheLine'] = dict(now=[(p['cue'], p['frame']) for p in J['placed'] if p['kind'] == 'cue' and 3194 <= p['frame'] < 3437], cuesFrom3437To3465=[(p['cue'], p['frame']) for p in J['placed'] if p['kind'] == 'cue' and 3437 <= p['frame'] < 3465])
out['beats'] = [(u.get('id'), u.get('first'), u.get('last')) for u in L.get('beats', []) if 3100 <= u.get('first', 0) <= 3700][:6]
json.dump(out, open('RIDER-CHECK_%s.json' % N, 'w'), indent=1)
for k_, v_ in out.items(): print(k_, json.dumps(v_))
