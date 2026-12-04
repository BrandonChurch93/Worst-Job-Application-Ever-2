#!/usr/bin/env python3
"""Verify a splice against its source. Usage: python3 verify_splice.py SOURCE.wav ARRANGED.wav [arrangement.json]"""
import json, sys
import numpy as np, soundfile as sf
arr = json.load(open(sys.argv[3] if len(sys.argv) > 3 else 'arrangement.json'))
y, sr = sf.read(sys.argv[1], always_2d=True, dtype='int16'); z, sr2 = sf.read(sys.argv[2], always_2d=True, dtype='int16')
ok = sr == sr2 == arr['sample_rate']
anchor = int(np.flatnonzero(np.abs(y.astype(float).mean(axis=1)) > 3276.8)[0]); shift = anchor - arr['source_anchor']
print('anchor', anchor, 'expected', arr['source_anchor'], 'shift', shift)
print('length', len(z), 'expected', arr['samples'], 'ok' if len(z) == arr['samples'] else 'FAIL'); ok &= len(z) == arr['samples']
P = arr['pieces']; X = arr['crossfade']['samples']
for k, p in enumerate(P):
    a, e = p['source']; o = p['output']
    a2 = a + (X if k else 0); o2 = o + (X if k else 0); e2 = e - (X if k < len(P) - 1 else 0)
    same = np.array_equal(z[o2:o2 + e2 - a2], y[a2 + shift:e2 + shift])
    print('piece', k, 'source', a2, 'to', e2, 'at', o2, 'identical' if same else 'FAIL'); ok &= bool(same)
    if k:
        pe = P[k - 1]['source'][1] + shift; w = np.arange(X)[:, None] / X
        want = y[pe - X:pe].astype(float) * (1 - w) + y[a + shift:a + X + shift].astype(float) * w
        d = int(np.abs(z[o:o + X].astype(float) - want).max().round())
        print('crossfade', k, 'largest difference', d, 'of 32768', 'ok' if d <= 32 else 'FAIL'); ok &= d <= 32
print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
