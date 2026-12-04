import json, sys, glob
import numpy as np, soundfile as sf
SPF = 800; names = sys.argv[1:]
def rd(n, a, b):
    J = json.load(open('one-%s.json' % n)); f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % n)[0]
    y, _ = sf.read(f, start=a * SPF, frames=(b - a) * SPF, dtype='float64'); return y / 10 ** (J['gainDb'] / 20)
new = names[0]; out = {}
for other in names[1:]:
    row = {}
    for lab, a, b in (('marketing 0 to 1055', 0, 1056), ('step1 1056 to 3179', 1056, 3180), ('pinball 3180 to 6320', 3180, 6321), ('boss 6321 to 12961', 6321, 12962), ('decision 12962 to 13923', 12962, 13924)):
        d = np.abs(rd(new, a, b) - rd(other, a, b)); row[lab] = dict(largestDifferenceOfFullScale=round(float(d.max()), 5), samplesDifferingByMoreThan0p002=int((d.max(axis=1) > 0.002).sum()))
    out[other] = row; print(other, json.dumps(row))
json.dump(dict(what='the new lay against each other lay, unit by unit, each file taken back by its master gain as printed to two places', new=new, against=out), open('REGIONS_%s.json' % new, 'w'), indent=1)
