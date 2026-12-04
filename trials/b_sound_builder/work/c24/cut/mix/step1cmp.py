import json, sys, glob
import numpy as np, soundfile as sf
A, B, LA, LB = sys.argv[1:5]
SR = 48000; SPF = 800; F0, F1 = 1056, 3180; H0, H1 = 1238.3, 1504.4
db = lambda v: 20 * np.log10(max(float(v), 1e-12))
def win(o, ms=400):
    w = int(SR * ms / 1000); c = np.concatenate([[0], np.cumsum((o ** 2).sum(axis=1))]); p = (c[w:] - c[:-w]) / w; return p
narr, _ = sf.read(glob.glob('NARRATOR-ONLY_*_a4eee659-wait_*.flac')[0], start=F0 * SPF, frames=(F1 - F0) * SPF, dtype='float64')
out = {}
for name, lst in ((A, LA), (B, LB)):
    J = json.load(open('one-%s.json' % name)); f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % name)[0]
    y, sr = sf.read(f, start=F0 * SPF, frames=(F1 - F0) * SPF, dtype='float64'); assert sr == SR
    g = 10 ** (-J['gainDb'] / 20); pre = y * g; rest = pre - narr
    a, b = int((H0 - F0) * SPF), int((H1 - F0) * SPF); w = int(SR * 0.4)
    pv, pr = win(narr[a:b]), win(rest[a:b]); d = 10 * np.log10(np.maximum(pv, 1e-20)) - 10 * np.log10(np.maximum(pr, 1e-20))
    loudv = 10 * np.log10(pv.max()); ok = 10 * np.log10(np.maximum(pv, 1e-20)) >= loudv - 10; i = int(np.argmin(np.where(ok, d, 1e9)))
    L = json.load(open(lst)); shots = [e['frame'] for e in L['events'] if e['name'] == 'bolt-fire' and F0 <= e['frame'] < F1]
    S0, S1 = 1134, 2247; sa, sb = (S0 - F0) * SPF, (S1 - F0) * SPF
    pw = win(y); k = int(np.argmax(pw)); pk = int(np.argmax(np.abs(y).max(axis=1)))
    r = dict(file=f, masterGainDb=J['gainDb'], lufs=J['lufs'], step1PeakDbfs=round(db(np.abs(y).max()), 1), step1PeakFrame=round(F0 + pk / SPF, 1), step1Loudest400msDb=round(10 * np.log10(pw.max()), 1), step1Loudest400msFromFrame=round(F0 + k / SPF, 1),
             beforeMaster=dict(peakDbfs=round(db(np.abs(pre).max()), 1), loudest400msDb=round(10 * np.log10(win(pre).max()), 1)),
             shots=len(shots), shotsStartingWhileLine2IsHeard=[s for s in shots if H0 <= s <= H1],
             line2=dict(heardFrames=[H0, H1], voiceDb=round(10 * np.log10(((narr[a:b] ** 2).sum(axis=1)).mean()), 1), restDb=round(10 * np.log10(((rest[a:b] ** 2).sum(axis=1)).mean()), 1),
                        voiceOverRestDb=round(10 * np.log10(((narr[a:b] ** 2).sum(axis=1)).mean() / ((rest[a:b] ** 2).sum(axis=1)).mean()), 1),
                        worst400msVoiceOverRestDb=round(float(d[i]), 1), worst400msFromFrame=round(H0 + i / SPF, 1), restLoudest400msDb=round(10 * np.log10(pr.max()), 1), voiceLoudest400msDb=round(loudv, 1)),
             scene1134to2247=dict(peakDbfs=round(db(np.abs(y[sa:sb]).max()), 1), peakFrame=round(S0 + int(np.argmax(np.abs(y[sa:sb]).max(axis=1))) / SPF, 1), loudest400msDb=round(10 * np.log10(win(y[sa:sb]).max()), 1), loudest400msFromFrame=round(S0 + int(np.argmax(win(y[sa:sb]))) / SPF, 1),
                                  beforeMasterPeakDbfs=round(db(np.abs(pre[sa:sb]).max()), 1), beforeMasterLoudest400msDb=round(10 * np.log10(win(pre[sa:sb]).max()), 1), beforeMasterWholeSceneDb=round(10 * np.log10(((pre[sa:sb] ** 2).sum(axis=1)).mean()), 1)))
    out[name] = r; print(name, json.dumps(r))
json.dump(dict(what='step 1 (frames 1056 to 3179) of two lays compared; level of a 400 ms window = 10 log10 of the mean of left squared plus right squared; before the master = the file less its master gain; rest = that less the narrator layer; worst 400 ms = the window, among those where the voice is within 10 dB of its loudest window, where the voice stands least over the rest', lays=out), open('STEP1-COMPARE_%s_against_%s.json' % (B, A), 'w'), indent=1)
