import json, sys, hashlib
import numpy as np, soundfile as sf
NOV, FULL, FIRST, SEC, DB, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
SR = 48000; SPF = 800; att, rel = int(0.08 * SR), int(0.3 * SR)
s = FIRST * SPF; e = s + int(round(SEC * SR)); a0 = (FIRST - 5) * SPF; b0 = e + rel
rest, sr = sf.read(NOV, start=a0, frames=b0 - a0, dtype='float64'); assert sr == SR
full, _ = sf.read(FULL, start=a0, frames=b0 - a0, dtype='float64')
k = 10 ** (-DB / 20); env = np.ones(b0 - a0)
env[s - att - a0:s - a0] = np.linspace(1, k, att); env[s - a0:e - a0] = k; env[e - a0:] = np.linspace(k, 1, rel)
lay = rest * (env - 1)[:, None]; sf.write(OUT, lay, SR, subtype='PCM_24')
b = open(OUT, 'rb').read(); voice = full - rest
db = lambda p: round(10 * np.log10(max(float(p), 1e-20)), 1)
rec = dict(what='a rider layer for the last mix of the review film only: everything but the voice lowered further under one narrator line, as a layer before the master that takes away a share of what lies there; the mixer, the config and every committed sound setting stay as they are', line=dict(firstFrame=FIRST, seconds=SEC, endFrame=round(e / SPF, 2)), extraDuckDb=DB, attackSeconds=0.08, releaseSeconds=0.3, layerFirstFrame=FIRST - 5, layerLastFrame=round(b0 / SPF, 2), file=OUT, bytes=len(b), sha256=hashlib.sha256(b).hexdigest(), restInTheLineDb=db((rest[s - a0:e - a0] ** 2).sum(axis=1).mean()), voiceInTheLineDb=db((voice[s - a0:e - a0] ** 2).sum(axis=1).mean()), voiceOutsideTheLineLargest=float(np.abs(np.concatenate([voice[:s - a0], voice[e - a0:]])).max()))
json.dump(rec, open(OUT.replace('.wav', '.json'), 'w'), indent=1); print(json.dumps(rec))
