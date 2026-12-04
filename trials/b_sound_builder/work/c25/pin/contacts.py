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
puts = []; strange = set()
for q in ('seq1', 'seq2', 'seq3', 'seq4c', 'seq5'):
    z = np.load(os.path.join(PUTD, 'puts-%s.npz' % q)); mg = float(z['master'])
    for at, buf, st in zip(z['at'], z['buf'], z['stems']):
        key = (q, str(buf))
        if key in SERVES: puts.append({'at': int(at), 'cue': SERVES[key][0], 'kinds': SERVES[key][1], 'stem': st.astype('float64') * mg, 'by': q, 'used': False})
        elif key not in NO_HIT: strange.add(key)
y, sr = sf.read(LAYIN, always_2d=True); assert sr == SR; lay = y[:, 0].copy(); db = lambda v: round(float(10 * np.log10((np.asarray(v) ** 2).mean() + 1e-12)), 1)
FLOOR = -60.0; BEFORE = 480
for r in rows:
    lo = r['n'] * SPF - BEFORE; hi = (r['n'] + 1) * SPF; c = [p for p in puts if not p['used'] and r['kind'] in p['kinds'] and lo <= p['at'] < hi and db(p['stem']) > FLOOR]
    if c:
        p = min(c, key=lambda p: (abs(p['at'] - r['n'] * SPF), -db(p['stem']))); p['used'] = True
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
layer = np.zeros(len(lay)); added = []
if MODE == 'lay':
    for j, r in enumerate([r for r in rows if r['cue'] is None]):
        x, label, flag = recipe(r['kind'], j); at = r['n'] * SPF; seg = lay[at:at + 1152]; aim = float(np.clip(db(seg) + 3.0, -34.0, -18.0)); x = x * g(aim - db(x[:1152])); x = x[:len(lay) - at]
        layer[at:at + len(x)] += x; r.update(cue=label, by='contact layer', at=at, note=('UNHEARD and WEAK' if flag else 'UNHEARD')); added.append((r, x))
    full = lay + layer; pk = float(20 * np.log10(np.abs(full).max())); dip = 0.0
    if pk > -1.48: full, dip = limit(full, -1.5)
    for r, x in added:
        at = r['at']; got = (full - (lay + layer - np.pad(x, (at, len(lay) - at - len(x)))))[at:at + 1152]; r['stem_db'] = db(got); r['over_db'] = round(db(x[:1152]) - db(lay[at:at + 1152]), 1)
    sf.write(OUTW, np.stack([full, full], 1), SR, subtype='PCM_16'); b = open(OUTW, 'rb').read()
    head = {'file': OUTW, 'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'md5': hashlib.md5(b).hexdigest(), 'peak dBFS': round(float(20 * np.log10(np.abs(full).max())), 2), 'peak before the contact layer': round(float(20 * np.log10(np.abs(lay).max())), 2), 'limiter deepest dB on the layered file': round(dip, 2), 'cues laid by the contact layer': len(added)}
else: head = {}
un = [r for r in rows if r['cue'] is None or r['stem_db'] is None or r['stem_db'] <= FLOOR]; kinds = {}
for r in un: kinds[r['kind']] = kinds.get(r['kind'], 0) + 1
rep = dict(head, **{'take json sha256': TAKE, 'lay read': LAYIN, 'lay read sha256': hashlib.sha256(open(LAYIN, 'rb').read()).hexdigest(), 'mode': MODE, 'the rule': 'a contact is sounded when a cue that serves the kind of thing struck begins on its frame (or up to 10 ms before it), one cue to one contact, and that cue alone reads over %d dBFS in its first 24 ms' % FLOOR, 'contacts': len(rows), 'sounded': len(rows) - len(un), 'unsounded': len(un), 'unsounded by kind': kinds, 'cue buffers the tool does not know': sorted(strange),
       'rows': [{'frame': r['n'], 'ball': r['ball'], 'strikes': r['strikes'], 'kind': r['kind'], 'names': r['names'], 'cue': r['cue'], 'laid by': r['by'], 'cue alone, its first 24 ms, dBFS': r['stem_db'], 'the cue over the lay without it, dB': r['over_db'], 'note': r['note']} for r in rows]})
tag = 'count' if MODE != 'lay' else 'laid'; json.dump(rep, open('contacts-%s.json' % tag, 'w'), indent=1)
L = ['| frame | ball | strikes | names | cue | laid by | cue alone, 24 ms, dBFS | over the lay without it, dB | note |', '|---|---|---|---|---|---|---|---|---|']
for r in rows: L.append('| %d | %s | %s (%s) | %s | %s | %s | %s | %s | %s |' % (r['n'], r['ball'], r['strikes'], r['kind'], ', '.join(r['names']), r['cue'] or 'NONE', r['by'] or '', r['stem_db'] if r['stem_db'] is not None else '', r['over_db'] if r['over_db'] is not None else '', r['note'] or 'UNSOUNDED'))
open('contacts-%s.md' % tag, 'w').write('\n'.join(L) + '\n')
for k, v in rep.items():
    if k != 'rows': print(k, ':', v)
for r in un: print('UNSOUNDED', r['n'], r['ball'], r['strikes'], r['kind'], r['names'])
print('contacts = %d, sounded = %d, unsounded = %d' % (len(rows), len(rows) - len(un), len(un)))
sys.exit(2 if strange else 1 if un else 0)
