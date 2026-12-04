import sys, json, csv, re, os, hashlib, numpy as np, soundfile as sf
from pinlib import *
CK, PUTD, LAYIN, MODE = sys.argv[1:5]; OUTW = sys.argv[5] if len(sys.argv) > 5 else None; TABLE = sys.argv[6] if len(sys.argv) > 6 else None
take = json.load(open(CK + '/pinball-take.json')); TAKE = hashlib.sha256(open(CK + '/pinball-take.json', 'rb').read()).hexdigest()
NOTHING_STRUCK = ('launch',); TOUCH = {'doorTurn': 'the door', 'wireHop': 'highway', 'houseThump': 'street.firehouse', 'rampOn': 'chute', 'hqDoorsIn': 'corporate.doors', 'steelOut': 'street.firehouse', 'steelHome': 'street.firehouse'}
KINDS = (('bumper', 'cup'), ('sling', 'sling'), ('flipper', 'flipper'), ('revolving', 'door'), ('the door', 'door'), ('corporate.doors', 'glass doors'), ('firehouse', 'house'), ('standup', 'target'), ('bank', 'target'), ('.top', 'wall'), ('floor', 'wood floor'), ('carpet', 'carpet'), ('corporate.hq', 'glass floor'), ('chute', 'rail'), ('highway', 'wire'), ('gate', 'gate'), ('drain', 'pipe'), ('pipe', 'pipe'), ('plunger', 'plunger'))
def kind_of(r):
    if r['ball'] == 'steel': return 'steel out' if 'Out' in r['names'][0] else 'steel home' if 'Home' in r['names'][0] else 'steel on steel'
    if r['strikes'] == 'steel': return 'steel ball'
    return next((kd for key, kd in KINDS if key in r['strikes']), 'unknown')
def from_take():
    rows = []
    for e in take['names']:
        nm = e['name']; base = re.sub(r'\d+$', '', nm.split('.')[0])
        if (e['kind'] == 'blow' and nm not in NOTHING_STRUCK) or (e['kind'] == 'cue' and base in TOUCH):
            ball = 'steel' if nm in ('steelOut', 'steelHome') else 'he and steel' if e.get('id') == 'steel' else 'he'; st = e.get('id') or TOUCH.get(base, '')
            same = [r for r in rows if r['n'] == e['n'] and r['ball'] == ball and r['strikes'] == st]
            if same: same[0]['names'].append(nm)
            else: rows.append({'n': e['n'], 'ball': ball, 'strikes': st, 'names': [nm]})
    return rows
def from_table(path):
    return [{'n': int(float(r['frame'])), 'ball': r.get('ball', 'he') or 'he', 'strikes': r.get('strikes', ''), 'names': [r.get('name') or 'row %d' % (i + 1)]} for i, r in enumerate(csv.DictReader(open(path)))]
rows = sorted(from_table(TABLE) if TABLE else from_take(), key=lambda r: (r['n'], r['names'][0]))
for r in rows: r['kind'] = kind_of(r)
SERVES = {('seq1', '<module>:cup'): ('cup-drop', ('plunger',)), ('seq1', '<module>:bang0'): ('spring-bang', ('plunger',)), ('seq1', 'build:sl'): ('sling-crack', ('sling',)), ('seq1', 'door:out'): ('door: strike, knocks, throw', ('door',)), ('seq1', 'build:tip'): ('dead-knock', ('flipper',)),
          ('seq2', 'build:kick'): ('cup-kicker or ricochet-knock', ('cup', 'wall', 'target')), ('seq2', 'build:eg'): ('sling-crack', ('sling',)), ('seq2', 'build:clap'): ('thunderclap', ('cup',)), ('seq2', 'build:kn'): ('dead-knock', ('flipper',)), ('seq2', 'build:ld'): ('street-landing', ('wood floor',)), ('seq2', 'build:sg'): ('sling-crack', ('sling',)), ('seq2', 'build:spk'): ('spark-tick', ('wire',)),
          ('seq3', 'build:sl'): ('house-slam', ('house',)), ('seq3', 'build:tp'): ('house-thump', ('house',)), ('seq3', 'build:bg'): ('firehouse-bang', ('house',)), ('seq3', 'build:ln'): ('loans-blow', ('target',)), ('seq3', 'build:sg'): ('sling-crack', ('sling',)), ('seq3', 'build:wk'): ('wall-knock', ('wall',)), ('seq3', 'build:fl'): ('landing on the flipper', ('flipper',)), ('seq3', 'build:ck'): ('the click', ('flipper',)),
          ('seq4c', 'build:wkn'): ('wall-knock', ('wall',)), ('seq4c', 'build:sn'): ('sign-blow', ('house',)), ('seq4c', 'build:sg'): ('sling-crack', ('sling',)), ('seq4c', 'build:st'): ('steel-on-glass', ('steel ball',)), ('seq4c', 'build:ld'): ('landing on the flipper', ('flipper',)), ('seq4c', 'build:cl'): ('the click', ('flipper',)),
          ('seq5', 'build:th'): ('ramp-throw', ('rail',)), ('seq5', 'build:cm'): ('comet-blow', ('door',)), ('seq5', 'door:out'): ('door: strike, knocks, throw', ('door',)), ('seq5', 'build:sg'): ('steel-and-glass', ('door',)), ('seq5', '<module>:pay'): ('payout bang', ('glass floor',)), ('seq5', '<module>:roofb'): ('roof-burst', ('glass floor',)), ('seq5', 'build:ld'): ('carpet-landing', ('carpet',)), ('seq5', 'build:kn'): ('gate-knock', ('gate',)), ('seq5', '<module>:grat'): ('glass-rattle', ('pipe',)), ('seq5', '<module>:PIPEK'): ('pipe-knock', ('pipe',))}
NO_HIT = {('seq1', 'build:clunks'), ('seq1', 'build:tks'), ('seq1', 'ratchet2:out'), ('seq1', '<module>:rub0'), ('seq1', '<module>:rel0'), ('seq1', '<module>:tick'), ('seq2', 'build:coins'), ('seq2', 'build:th'), ('seq2', 'build:tk'), ('seq2', 'build:cl'), ('seq3', 'wind_ticks:out'), ('seq3', 'build:dk'), ('seq3', 'build:fc'), ('seq4c', '<module>:dg0'), ('seq4c', 'build:dg'), ('seq4c', 'build:fx'), ('seq4c', 'wind_short:out'), ('seq4c', 'build:jt'), ('seq5', 'build:cl'), ('seq5', 'alone3:b'), ('seq5', '<module>:hiss')}
puts = []; allputs = []; strange = set()
for q in ('seq1', 'seq2', 'seq3', 'seq4c', 'seq5'):
    z = np.load(os.path.join(PUTD, 'puts-%s.npz' % q)); mg = float(z['master'])
    for at, buf, st, fu, ln in zip(z['at'], z['buf'], z['stems'], z['full'] if 'full' in z else z['stems'], z['length']):
        key = (q, str(buf)); allputs.append({'at': int(at), 'x': fu.astype('float64')[:int(ln)] * mg, 'len': int(ln), 'by': q, 'buf': str(buf)})
        if key in SERVES: puts.append({'at': int(at), 'cue': SERVES[key][0], 'kinds': SERVES[key][1], 'stem': st.astype('float64') * mg, 'x': fu.astype('float64')[:int(ln)] * mg, 'len': int(ln), 'by': q, 'used': False, 'row': None})
        elif key not in NO_HIT: strange.add(key)
y, sr = sf.read(LAYIN, always_2d=True); assert sr == SR; lay = y[:, 0].copy(); db = lambda v: round(float(10 * np.log10((np.asarray(v) ** 2).mean() + 1e-12)), 1)
FLOOR = -60.0; BEFORE = 480
for r in rows:
    lo = r['n'] * SPF - BEFORE; hi = (r['n'] + 1) * SPF; c = [p for p in puts if not p['used'] and r['kind'] in p['kinds'] and lo <= p['at'] < hi and db(p['stem']) > FLOOR]
    if c:
        p = min(c, key=lambda p: (abs(p['at'] - r['n'] * SPF), -db(p['stem']))); p['used'] = True; p['row'] = r
        r.update(cue=p['cue'], by=p['by'], at=p['at'], stem_db=db(p['stem']))
        seg = lay[p['at']:p['at'] + 1152]; r['over_db'] = round(db(p['stem'][:len(seg)]) - db(seg - p['stem'][:len(seg)]), 1); r['note'] = 'UNHEARD'
    else: r.update(cue=None, by=None, at=None, stem_db=None, over_db=None, note='')
def onset(x): r = r10(x); i = int(np.argmax(r)); return x[max(0, i * 480 - 240):]
def mix(*parts):
    out = np.zeros(max(len(p) for p in parts))
    for p in parts: out[:len(p)] += p
    return out
def recipe(kind, j):
    if kind == 'cup': return tail(kicker(j % 2), 2 / FPS), 'cup-kicker, two frames', ''
    if kind == 'sling': return tail(load(('sling.1', 'sling.2')[j % 2]), 0.05), 'sling-crack, 50 ms', ''
    if kind == 'flipper': return tail(load('flipper-save'), 0.10), 'kept flipper-save, 0.10 s', ''
    if kind == 'door': return tail(filt(load('doors-slam'), 'lowpass', 1200), 0.06), 'door-knock: kept doors-slam under 1,200 Hz, 60 ms', ''
    if kind == 'glass doors': return mix(tail(load('doors-slam'), 0.12), tail(filt(load('arena-split'), 'highpass', 1000), 0.10) * g(-3)), 'doors-blown-in: kept doors-slam (0.12 s) with kept arena-split over 1 kHz', 'WEAK'
    if kind == 'house': return tail(onset(load('firehouse-take')), 0.12), 'kept firehouse-take from its blow, 0.12 s', ''
    if kind == 'target': return tail(load('pin-target'), 0.09), 'kept pin-target, 90 ms', ''
    if kind == 'wall': return tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07), 'wall-knock: kept drop-target.2 under 3 kHz, 70 ms', ''
    if kind == 'wood floor': return tail(load('ball-drop'), 0.11), 'kept ball-drop, 0.11 s', ''
    if kind == 'carpet': return mix(tail(filt(load('ball-drop'), 'lowpass', 500), 0.11), tail(filt(load('stamp'), 'lowpass', 260), 0.09)), 'kept ball-drop under 500 Hz with the low of kept stamp', ''
    if kind == 'glass floor': return mix(tail(load('ball-drop'), 0.06), tail(filt(load('arena-split'), 'highpass', 1000), 0.08) * g(-3)), 'kept ball-drop (60 ms) with kept arena-split over 1 kHz', 'WEAK'
    if kind == 'rail': return mix(tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07), tail(load('reel-stop'), 0.035) * g(-3)), 'rail-knock: kept drop-target.2 under 3 kHz with the front of kept reel-stop', 'WEAK'
    if kind == 'wire': return electric_tick(), 'spark-tick: kept flasher, 20 ms', ''
    if kind in ('gate', 'pipe'): return tail(onset(load('inbox-take')), 0.08), 'kept inbox-take from its blow, 80 ms', ''
    if kind == 'plunger': return tail(load('plunger'), 0.15), 'kept plunger, 0.15 s', ''
    if kind == 'steel out': return tail(onset(load('tier-fall')), 0.12), 'steel-out: kept tier-fall from its landing, 0.12 s', ''
    if kind == 'steel home': return tail(onset(load('firehouse-take')), 0.15), 'steel-home: kept firehouse-take from its blow, 0.15 s', ''
    if kind in ('steel on steel', 'steel ball'): return mix(tail(load('healthbar-drop'), 0.12), tail(load('pin-target'), 0.09) * g(-3)), 'kept healthbar-drop with kept pin-target', ''
    return tail(load('pin-target'), 0.09), 'kept pin-target, 90 ms (THE KIND STRUCK IS NOT IN THE TABLE)', 'WEAK'
LEAST = float(os.environ.get('PIN_LEAST', '-6')); N = len(lay); t3 = lambda m, n: db(m[n * SPF:(n + 3) * SPF]); t1 = lambda m, n: db(m[n * SPF:(n + 1) * SPF]); fr = take['frames']
def clicks(m): return {k: [fr[k], db(m[fr[k] * SPF:fr[k] * SPF + 1152]), round(db(m[fr[k] * SPF:fr[k] * SPF + 1152]) - max(t1(m, n) for n in range(fr[k] - 6, fr[k])), 1)] for k in ('click1', 'click2', 'click3') if k in fr}
def env(at, ln, d):
    a, h, rl = 96, int(np.clip(ln, 1152, 4800)), 1440; e = np.r_[0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a), np.ones(h), 0.5 + 0.5 * np.cos(np.pi * np.arange(rl) / rl)] * -d; i = at - a
    if i < 0: e = e[-i:]; i = 0
    return i, e[:N - i]
def render(cs, bed0):
    S = np.zeros(N)
    for c in cs:
        if c['duck'] > 0: i, e = env(c['at'], c['len'], c['duck']); S[i:i + len(e)] += e; c['env'] = (i, e)
        else: c['env'] = None
    out = bed0 * g(S)
    for c in cs:
        at, x = c['at'], c['x']; Sk = S[at:at + len(x)].copy()
        if c['hold']: Sk[:] = 0
        else:
            for o in cs:
                if o['env'] is not None and o['at'] <= at:
                    i, e = o['env']; lo, hi = max(i, at), min(i + len(e), at + len(x))
                    if hi > lo: Sk[lo - at:hi - at] -= e[lo - i:hi - i]
        up = np.full(len(x), g(c['up']))
        if c['len'] > len(x) and len(x) > 2400: up[-2400:] = 1.0 + (g(c['up']) - 1.0) * np.linspace(1, 0, 2400)
        c['part'] = x * up * g(Sk); out[at:at + len(x)] += c['part']
    return out
def measure(cs, out, gn=None):
    for c in cs:
        if c['row'] is None: continue
        at = c['at']; p = np.zeros(1152); q = c['part'][:1152] * (gn[at:at + len(c['part'][:1152])] if gn is not None else 1.0); p[:len(q)] = q; seg = out[at:at + 1152]
        c['row']['stem_db'] = db(p[:len(seg)]); c['row']['over_db'] = round(db(p[:len(seg)]) - db(seg - p[:len(seg)]), 1)
layer = np.zeros(N); added = []; CK6 = sorted((fr[k], k) for k in ('click1', 'click2', 'click3') if k in fr); RUNGS = [k for k in ('plungerBlow', 'doorStrike', 'doorThrow', 'tripleKick', 'houseKick', 'signHit', 'steelHit', 'rampThrow', 'hqStrike', 'windowsRoof') if k in fr]; before_click = []
for r in rows: r['duck'] = 0.0; r['up'] = 0.0
under0 = sum(1 for r in rows if r['over_db'] is not None and r['over_db'] < LEAST)
if MODE == 'lay':
    cs = [{'at': p['at'], 'x': p['x'][:max(0, N - p['at'])], 'len': p['len'], 'row': p['row'], 'hold': p['cue'] == 'the click', 'duck': 0.0, 'up': 0.0} for p in puts if p['used'] or p['cue'] == 'the click']
    for j, r in enumerate([r for r in rows if r['cue'] is None]):
        x, label, flag = recipe(r['kind'], j); at = r['n'] * SPF; seg = lay[at:at + 1152]; aim = float(np.clip(db(seg) + 3.0, -34.0, -18.0)); x = x * g(aim - db(x[:1152])); x = x[:N - at]; nxt = next(((cf, k) for cf, k in CK6 if cf > r['n']), None)
        if nxt and at + len(x) > (nxt[0] - 6) * SPF: room = (nxt[0] - 6) * SPF - at; x = tail(x, max(room, 2 * SPF) / SR); label += '; CUT to end before the six frames before %s' % nxt[1] if room >= 2 * SPF else '; IT LIES IN THE SIX FRAMES BEFORE %s, cut to two frames' % nxt[1]
        layer[at:at + len(x)] += x; r.update(cue=label, by='contact layer', at=at, note=('UNHEARD and WEAK' if flag else 'UNHEARD')); added.append(r); cs.append({'at': at, 'x': x, 'len': len(x), 'row': r, 'hold': False, 'duck': 0.0, 'up': 0.0})
    base = lay + layer
    for k in RUNGS:
        n = fr[k]; here = [c for c in cs if n * SPF - 480 <= c['at'] < (n + 1) * SPF]
        if not here:
            cand = [p for p in allputs if n * SPF - 480 <= p['at'] < (n + 1) * SPF]
            if cand: p = max(cand, key=lambda p: db(p['x'][:2400])); cs.append({'at': p['at'], 'x': p['x'][:max(0, N - p['at'])], 'len': p['len'], 'row': None, 'hold': False, 'duck': 0.0, 'up': 0.0})
    for c in cs:
        for cf, k in CK6:
            if c['row'] is not None and c['at'] < cf * SPF and c['at'] + c['len'] > (cf - 6) * SPF and c['at'] != cf * SPF: before_click.append([c['row']['n'], c['row']['names'], c['row']['by'], k])
    bed0 = base.copy()
    for c in cs: bed0[c['at']:c['at'] + len(c['x'])] -= c['x']
    out = render(cs, bed0); measure(cs, out); under1 = sum(1 for r in rows if r['over_db'] < LEAST); rung_up = {}; rung_none = []
    off = lambda: [k for k in RUNGS if t3(lay, fr[k]) - t3(out, fr[k]) >= 0.1 or (k in rung_up and t3(out, fr[k]) - t3(lay, fr[k]) >= 0.1)]
    def rung_hit(k): n = fr[k]; here = [c for c in cs if n * SPF - 480 <= c['at'] < (n + 1) * SPF and not c['hold']]; return max(here, key=lambda c: db(c['x'][:2400])) if here else None
    for step in range(16):
        low = [c for c in cs if c['row'] is not None and c['row']['over_db'] < LEAST]; fell = off()
        if not low and not fell: break
        for c in low:
            if step < 6 and c['duck'] < 24.0: c['duck'] = min(24.0, c['duck'] + LEAST + 0.5 - c['row']['over_db'])
            elif c['up'] < 6.0: c['up'] = min(6.0, c['up'] + LEAST + 0.3 - c['row']['over_db'])
        if low: out = render(cs, bed0); measure(cs, out); fell = off()
        for k in fell:
            c = rung_hit(k); n = fr[k]
            if c is None or (c['up'] >= 12.0 and t3(out, n) < t3(lay, n)): rung_none.append(k); continue
            w = slice(n * SPF, (n + 3) * SPF); ph = np.zeros(N); ph[c['at']:c['at'] + len(c['part'])] = c['part']; P1 = float((out[w] ** 2).mean()); PH = float((ph[w] ** 2).mean()) + 1e-15; P0 = float((lay[w] ** 2).mean()); rest = max(P1 - PH, 0.0)
            add = float(np.clip(10 * np.log10(max(P0 - rest, 1e-15) / PH), -6.0, 6.0)); c['up'] = float(np.clip(c['up'] + add, 0.0, 12.0)); rung_up[k] = round(c['up'], 1)
        if fell: out = render(cs, bed0); measure(cs, out)
    full = out; pk = float(20 * np.log10(np.abs(full).max())); dip = 0.0; gn = None
    if pk > -1.48: full, dip = limit(out, -1.5); gn = np.where(np.abs(out) > 1e-9, full / np.where(np.abs(out) > 1e-9, out, 1.0), 1.0); measure(cs, full, gn)
    for c in cs:
        if c['row'] is not None: c['row']['duck'] = round(c['duck'], 1); c['row']['up'] = round(c['up'], 1)
    sf.write(OUTW, np.stack([full, full], 1), SR, subtype='PCM_16'); b = open(OUTW, 'rb').read()
    moved = {k: [v, t3(lay, v), t3(full, v), round(t3(full, v) - t3(lay, v), 1)] for k, v in sorted(fr.items(), key=lambda kv: kv[1]) if v + 3 <= N // SPF and abs(t3(full, v) - t3(lay, v)) >= 0.1}
    cc = fr.get('cupCatch', fr.get('launch', 0)); NFR = N // SPF
    head = {'file': OUTW, 'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'md5': hashlib.md5(b).hexdigest(), 'peak dBFS': round(float(20 * np.log10(np.abs(full).max())), 2), 'peak of the lay read': round(float(20 * np.log10(np.abs(lay).max())), 2), 'limiter deepest dB on the file written': round(dip, 2), 'cues laid by the contact layer': len(added),
            'the least a cue may read against the lay without it, dB': LEAST, 'cues under it on the lay read': under0, 'cues under it with the contact layer, before any ducking': under1, 'cues ducked under': sum(1 for c in cs if c['duck'] > 0), 'deepest duck dB': max([c['duck'] for c in cs] + [0.0]), 'cues raised': sum(1 for c in cs if c['up'] > 0), 'most raised dB': max([c['up'] for c in cs] + [0.0]),
            'the duck': 'what lies under a cue is lowered from 2 ms before its front, for its length (not under 24 ms, not over 100 ms), and let back over 30 ms; a cue that began before it is lowered with the bed; a cue that begins on it or after it is not; the clicks are never lowered',
            'THE LADDER: name, frame, three frames on the lay read, on the file written, the move': [[k, fr[k], t3(lay, fr[k]), t3(full, fr[k]), round(t3(full, fr[k]) - t3(lay, fr[k]), 1)] for k in RUNGS], 'rungs lowered by the ducking and brought back by raising their hit: the raise, dB': rung_up, 'rungs lowered that have no hit of their own to raise, or whose hit is raised as far as the tool goes': sorted(set(rung_none)), 'cues that lie in the six frames before a click: frame, names, laid by, the click': before_click, 'names whose three frames moved by 0.1 dB or more: frame, on the lay read, on the file written, the move': moved, 'the clicks on the lay read: frame, its 24 ms, over the loudest of the six frames before': clicks(lay), 'the clicks on the file written': clicks(full),
            'Test A on the file written: runs of 0.3 s under -40 (empty is clean)': test_a(full, cc / 60, (NFR - 4) / 60)}
else: head = {'the least a cue may read against the lay without it, dB': LEAST, 'cues under it on the lay read': under0}
un = [r for r in rows if r['cue'] is None or r['stem_db'] is None or r['stem_db'] <= FLOOR]; kinds = {}; low = [r for r in rows if r not in un and r['over_db'] < LEAST]
for r in un: kinds[r['kind']] = kinds.get(r['kind'], 0) + 1
rep = dict(head, **{'take json sha256': TAKE, 'lay read': LAYIN, 'lay read sha256': hashlib.sha256(open(LAYIN, 'rb').read()).hexdigest(), 'mode': MODE, 'the rule': 'a contact is sounded when a cue that serves the kind of thing struck begins on its frame (or up to 10 ms before it), one cue to one contact, and that cue alone reads over %d dBFS in its first 24 ms' % FLOOR, 'contacts': len(rows), 'sounded': len(rows) - len(un), 'unsounded': len(un), 'unsounded by kind': kinds, 'sounded and under the least': len(low), 'cue buffers the tool does not know': sorted(strange),
       'rows': [{'frame': r['n'], 'ball': r['ball'], 'strikes': r['strikes'], 'kind': r['kind'], 'names': r['names'], 'cue': r['cue'], 'laid by': r['by'], 'cue alone, its first 24 ms, dBFS': r['stem_db'], 'the cue over the lay without it, dB': r['over_db'], 'ducked under it, dB': r['duck'], 'raised, dB': r['up'], 'note': r['note']} for r in rows]})
tag = 'count' if MODE != 'lay' else 'laid'; json.dump(rep, open('contacts-%s.json' % tag, 'w'), indent=1)
L = ['| frame | ball | strikes | names | cue | laid by | cue alone, 24 ms, dBFS | over the lay without it, dB | ducked under it, dB | raised, dB | note |', '|---|---|---|---|---|---|---|---|---|---|---|']
for r in rows: L.append('| %d | %s | %s (%s) | %s | %s | %s | %s | %s | %s | %s | %s |' % (r['n'], r['ball'], r['strikes'], r['kind'], ', '.join(r['names']), r['cue'] or 'NONE', r['by'] or '', r['stem_db'] if r['stem_db'] is not None else '', r['over_db'] if r['over_db'] is not None else '', r['duck'] or '', r['up'] or '', r['note'] or 'UNSOUNDED'))
open('contacts-%s.md' % tag, 'w').write('\n'.join(L) + '\n')
for k, v in rep.items():
    if k != 'rows': print(k, ':', v)
for r in un: print('UNSOUNDED', r['n'], r['ball'], r['strikes'], r['kind'], r['names'])
for r in low: print('UNDER THE LEAST', r['n'], r['strikes'], r['kind'], r['names'], r['over_db'], 'ducked', r['duck'], 'raised', r['up'])
print('contacts = %d, sounded = %d, unsounded = %d, sounded and under %g dB against the lay without it = %d' % (len(rows), len(rows) - len(un), len(un), LEAST, len(low)))
sys.exit(2 if strange else 1 if un else 3 if low and MODE == 'lay' else 0)
