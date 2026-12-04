import json, sys, math, hashlib
import numpy as np, soundfile as sf
LIST, OUT = sys.argv[1], sys.argv[2]
SR = 48000; SPF = 800; KEPT = '/tmp/wjae-m55/audio/kept/'
PLAN = {'keyboard-seat': 'row-close', 'turret-blow': 'button-burst'}
L = json.load(open(LIST)); line2 = [l['first'] for l in L['lines'] if l['id'] == 'line.step1.firstName.0'][0]
ev = [e for e in L['events'] if e['name'] in PLAN]
assert [e['name'] for e in ev] == ['keyboard-seat', 'turret-blow', 'turret-blow'], [e['name'] for e in ev]
first = min(e['frame'] for e in ev)
def pan(x):
    p = max(-1, min(1, (x - 960) / 960)) * 0.35; t = ((p + 1) / 2) * (math.pi / 2); return math.cos(t), math.sin(t), p
wav = {n: sf.read(KEPT + n + '.wav', dtype='float64') for n in set(PLAN.values())}
end = max((e['frame'] - first) * SPF + len(wav[PLAN[e['name']]][0]) for e in ev)
out = np.zeros((end, 2)); rows = []
low = 10 ** (-8 / 20); att = int(0.08 * SR); d0 = (line2 - first) * SPF - att
for e in ev:
    y, sr = wav[PLAN[e['name']]]; assert sr == SR and y.ndim == 1
    l, r, p = pan(e['x']); s = (e['frame'] - first) * SPF; g = np.ones(len(y)); ducked = 0
    if e['frame'] < line2:
        i = np.arange(s, s + len(y)); k = np.clip((i - d0) / att, 0, 1); g = 1 + k * (low - 1); ducked = int((k > 0).sum())
    out[s:s + len(y), 0] += y * g * l; out[s:s + len(y), 1] += y * g * r
    rows.append(dict(event=e['name'], frame=e['frame'], x=e['x'], pan=round(p, 4), standIn=PLAN[e['name']], samples=len(y), seconds=round(len(y) / SR, 4), gainDb=0, samplesInsideTheDuckRampBeforeLine2=ducked))
sf.write(OUT, out, SR, subtype='PCM_24')
b = open(OUT, 'rb').read()
rec = dict(what='the three stand-ins of the one-field step 1 as one layer, each a kept file at its own level with the pan law of the mixer; frames from the cut list only', list=LIST, listMd5=hashlib.md5(open(LIST, 'rb').read()).hexdigest(), file=OUT, firstFrame=first, samples=end, bytes=len(b), sha256=hashlib.sha256(b).hexdigest(), peak=round(float(np.abs(out).max()), 4), rows=rows)
json.dump(rec, open(OUT.replace('.wav', '.json'), 'w'), indent=1); print(json.dumps(rec)[:1400])
