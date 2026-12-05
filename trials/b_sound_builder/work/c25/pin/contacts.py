import sys, json, csv, re, os, hashlib, numpy as np, soundfile as sf
from pinlib import *
CK, PUTD, LAYIN, MODE = sys.argv[1:5]; OUTW = sys.argv[5] if len(sys.argv) > 5 else None; TABLE = sys.argv[6] if len(sys.argv) > 6 else None
take = json.load(open(CK + '/pinball-take.json')); TAKE = hashlib.sha256(open(CK + '/pinball-take.json', 'rb').read()).hexdigest()
NOTHING_STRUCK = ('launch',) + tuple(q for q in os.environ.get('PIN_NOTHING', '').split(',') if q); TOUCH = {'doorTurn': 'the door', 'wireHop': 'highway', 'houseThump': 'street.firehouse', 'rampOn': 'chute', 'doorFling': 'corporate.revolving', 'doorHurl': 'corporate.revolving', 'flipperWake': 'corporate.flipper.right', 'flipperDead': 'corporate.flipper.right', 'hqDoorsIn': 'corporate.doors', 'steelOut': 'street.firehouse', 'steelHome': 'street.firehouse'}
K12 = os.environ.get('PIN_KINDS12', '') == '1'; ROWS12 = dict(q.split('=') for q in os.environ.get('PIN_ROWS', '').split(',') if '=' in q); KINDS = ((('sling.post', 'post'), ('police', 'glass wall'), ('.drop.', 'drop target'), ('beach.wall', 'glass wall'), ('palm', 'post')) if K12 else ()) + (('lamp', 'lamp'), ('bumper', 'cup'), ('sling', 'sling'), ('flipper', 'flipper'), ('revolving', 'door'), ('the door', 'door'), ('corporate.doors', 'glass doors'), ('firehouse', 'house'), ('standup', 'target'), ('bank', 'target'), ('.top', 'wall'), ('floor', 'wood floor'), ('carpet', 'carpet'), ('corporate.hq', 'glass floor'), ('chute', 'rail'), ('highway', 'wire'), ('gate', 'gate'), ('drain', 'pipe'), ('pipe', 'pipe'), ('plunger', 'plunger'))
def kind_of(r):
    sk = steel(r['names'][0])
    for key, kd in (('sillBounce', 'sill'), ('saveBat', 'flipper bat'), ('flipperWake', 'flipper wake'), ('flipperDead', 'flipper dead'), ('flipperThud', 'flipper thud'), ('globeKnock', 'globe')):
        if r['names'][0].startswith(key): return kd
    if r.get('kind0'): return r['kind0']
    if sk and sk[0] in ('Out', 'Home', 'Clack', 'Kick', 'Bat', 'Gone', 'Tip', 'In'): return {'Tip': 'steel tip', 'In': 'rail', 'Out': 'steel out', 'Home': 'steel home', 'Clack': 'steel on steel', 'Kick': 'sling', 'Bat': 'flipper', 'Gone': 'steel gone'}[sk[0]]
    if r['strikes'] == 'steel': return 'steel ball'
    return next((kd for key, kd in KINDS if key in r['strikes']), 'unknown')
def steel(nm):
    m = re.match(r'^steel(Out|Hit|Kick|Home|Clack|Bat|Knock|Gone%s)((?:\.\d+)*)$' % ('|Tip|In' if K12 else ''), nm); return (m.group(1), [int(q) for q in m.group(2).split('.') if q] or [1]) if m else None
sb = lambda k: 'steel' if k == 1 else 'steel.%d' % k
def from_take():
    rows = []
    for e in take['names']:
        nm = e['name']; base = re.sub(r'\d+$', '', nm.split('.')[0])
        sk = steel(nm)
        if nm in ROWS12: rows.append({'n': e['n'], 'ball': 'none', 'strikes': e.get('id') or '', 'names': [nm], 'kind0': ROWS12[nm]}); continue
        if (e['kind'] == 'blow' and nm not in NOTHING_STRUCK) or (e['kind'] == 'cue' and base in TOUCH and nm not in NOTHING_STRUCK) or sk:
            ball = 'he and steel' if e.get('id') == 'steel' else 'steel' if nm.startswith('steel') else 'he'; st = e.get('id') or TOUCH.get(base, '')
            if sk: ball = 'he and ' + sb(sk[1][0]) if sk[0] == 'Hit' else ' and '.join(sb(k) for k in sk[1]) if sk[0] == 'Clack' else sb(sk[1][0]); st = 'steel' if sk[0] in ('Hit', 'Clack') else 'apron' if sk[0] == 'Gone' else st
            same = [r for r in rows if r['n'] == e['n'] and r['ball'] == ball and r['strikes'] == st]
            if same: same[0]['names'].append(nm)
            else: rows.append({'n': e['n'], 'ball': ball, 'strikes': st, 'names': [nm]})
    ck = take.get('clock') or []
    for s in (take.get('steel') or []) if K12 and ck else []:
        for l in s['legs']:
            if l.get('k') == 'rail' and l.get('id'): rows.append({'n': int(np.ceil(np.interp(l['t'], [c['t'] for c in ck], [c['n'] for c in ck]) - 1e-6)), 'ball': s['id'], 'strikes': l['id'], 'names': ['%s onto %s' % (s['id'], l['id'])], 'kind0': 'rail'})
    return rows
def from_table(path):
    return [{'n': int(float(r['frame'])), 'ball': r.get('ball', 'he') or 'he', 'strikes': r.get('strikes', ''), 'names': [r.get('name') or 'row %d' % (i + 1)]} for i, r in enumerate(csv.DictReader(open(path)))]
rows = sorted(from_table(TABLE) if TABLE else from_take(), key=lambda r: (r['n'], r['names'][0]))
for r in rows: r['kind'] = kind_of(r)
for a, b in [q.split('=') for q in os.environ.get('PIN_ONE', '').split(',') if '=' in q]:
    ra = next((r for r in rows if a in r['names']), None); rb = next((r for r in rows if b in r['names']), None)
    if ra is not None and rb is not None and ra is not rb: rb['names'].append(a); rows.remove(ra)
WINDOWS = os.environ.get('PIN_WINDOWS', '') == '1'
if WINDOWS:
    for nm in ('windowFirst', 'windowsRoof'):
        if nm in take['frames'] and not any(nm in r['names'] for r in rows): rows.append({'n': take['frames'][nm], 'ball': 'none', 'strikes': 'the windows', 'names': [nm], 'kind': 'window'})
    rows.sort(key=lambda r: (r['n'], r['names'][0]))
    for a, b in [q.split('=') for q in os.environ.get('PIN_ONE', '').split(',') if '=' in q]:
        ra = next((r for r in rows if a in r['names']), None); rb = next((r for r in rows if b in r['names']), None)
        if ra is not None and rb is not None and ra is not rb: rb['names'].append(a); rows.remove(ra)
SERVES = {('seq1', '<module>:cup'): ('cup-drop', ('plunger',)), ('seq1', '<module>:bang0'): ('spring-bang', ('plunger',)), ('seq1', 'build:sl'): ('sling-crack', ('sling',)), ('seq1', 'door:out'): ('door: strike, knocks, throw', ('door',)), ('seq1', 'build:tip'): ('dead-knock', ('flipper',)),
          ('seq2', 'build:kick'): ('cup-kicker or ricochet-knock', ('cup', 'wall', 'target')), ('seq2', 'build:eg'): ('sling-crack', ('sling',)), ('seq2', 'build:clap'): ('thunderclap', ('cup',)), ('seq2', 'build:kn'): ('dead-knock', ('flipper',)), ('seq2', 'build:ld'): ('street-landing', ('wood floor',)), ('seq2', 'build:sg'): ('sling-crack', ('sling',)), ('seq2', 'build:spk'): ('spark-tick', ('wire',)),
          ('seq3', 'build:sl'): ('house-slam', ('house',)), ('seq3', 'build:tp'): ('house-thump', ('house',)), ('seq3', 'build:bg'): ('firehouse-bang', ('house',)), ('seq3', 'build:ln'): ('loans-blow', ('target',)), ('seq3', 'build:sg'): ('sling-crack', ('sling',)), ('seq3', 'build:wk'): ('wall-knock', ('wall',)), ('seq3', 'build:fl'): ('landing on the flipper', ('flipper',)), ('seq3', 'build:ck'): ('the click', ('flipper',)),
          ('seq4c', 'build:wkn'): ('wall-knock', ('wall',)), ('seq4c', 'build:sn'): ('sign-blow', ('house',)), ('seq4c', 'build:sg'): ('sling-crack', ('sling',)), ('seq4c', 'build:st'): ('steel-on-glass', ('steel ball',)), ('seq4c', 'build:ld'): ('landing on the flipper', ('flipper',)), ('seq4c', 'build:cl'): ('the click', ('flipper',)),
          ('street12', 'build:bg'): ('firehouse-bang', ('steel out', 'glass house')), ('street12', 'build:st'): ('steel-on-glass', ('steel ball',)), ('street12', 'build:ld'): ('landing on the flipper', ('flipper',)), ('street12', 'build:cl'): ('the click', ('flipper',)),
          ('seq5', 'build:th'): ('ramp-throw', ('rail',)), ('seq5', 'build:cm'): ('comet-blow', ('door',)), ('seq5', 'build:c2'): ('comet-blow', ('door',)), ('seq5', 'build:sk'): ('sling-crack', ('sling',)), ('seq5', 'door:out'): ('door: strike, knocks, throw', ('door',)), ('seq5', 'build:sg'): ('steel-and-glass', ('door',)), ('seq5', '<module>:pay'): ('payout bang', ('glass floor',)), ('seq5', '<module>:roofb'): ('roof-burst', ('glass floor',)), ('seq5', 'build:ld'): ('carpet-landing', ('carpet',)), ('seq5', 'build:kn'): ('gate-knock', ('gate',)), ('seq5', 'build:bt'): ('door-bat', ('door',)), ('seq5', '<module>:grat'): ('glass-rattle', ('pipe',)), ('seq5', '<module>:PIPEK'): ('pipe-knock', ('pipe',))}
SERVES.update({('door12', b): v for (a, b), v in SERVES.items() if a == 'seq5'}); SERVES[('door12', 'build:rb')] = ('roof-burst, the gold doors blown in with it where they share its frame', ('glass floor', 'window'))
if WINDOWS:
    for k in (('seq5', '<module>:pay'), ('seq5', '<module>:roofb'), ('door12', '<module>:pay'), ('door12', '<module>:roofb')): SERVES[k] = (SERVES[k][0], SERVES[k][1] + ('window',))
NO_HIT = {('seq1', 'build:clunks'), ('seq1', 'build:tks'), ('seq1', 'ratchet2:out'), ('seq1', '<module>:rub0'), ('seq1', '<module>:rel0'), ('seq1', '<module>:tick'), ('seq2', 'build:coins'), ('seq2', 'build:th'), ('seq2', 'build:tk'), ('seq2', 'build:cl'), ('seq3', 'wind_ticks:out'), ('seq3', 'build:dk'), ('seq3', 'build:fc'), ('seq4c', '<module>:dg0'), ('seq4c', 'build:dg'), ('seq4c', 'build:fx'), ('seq4c', 'wind_short:out'), ('seq4c', 'build:jt'), ('street12', 'build:fw'), ('street12', 'build:fx'), ('street12', 'build:jt'), ('street12', 'wind_short:out'), ('seq5', 'build:cl'), ('seq5', 'alone3:b'), ('seq5', '<module>:hiss')}
NO_HIT |= {('door12', b) for a, b in NO_HIT if a == 'seq5'}; puts = []; allputs = []; strange = set()
for q in os.environ.get('PIN_PARTS', 'seq1,seq2,seq3,seq4c,seq5').split(','):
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
def recipe(kind, j, bat=False):
    if kind == 'cup': return tail(kicker(j % 2), 2 / FPS), 'cup-kicker, two frames', ''
    if kind == 'sling': return tail(load(('sling.1', 'sling.2')[j % 2]), 0.05), 'sling-crack, 50 ms', ''
    if kind == 'flipper': return tail(load('flipper-save'), 0.10), 'kept flipper-save, 0.10 s', ''
    if kind == 'door' and bat: return mix(tail(load('doors-slam'), 0.12), tail(load('sling.2'), 0.05) * g(-3)), 'door-bat: kept doors-slam (0.12 s) with the front of kept sling.2', ''
    if kind == 'door': return tail(filt(load('doors-slam'), 'lowpass', 1200), 0.06), 'door-knock: kept doors-slam under 1,200 Hz, 60 ms', ''
    if kind == 'glass doors': return mix(tail(load('doors-slam'), 0.12), tail(filt(load('arena-split'), 'highpass', 1000), 0.10) * g(-3)), 'doors-blown-in: kept doors-slam (0.12 s) with kept arena-split over 1 kHz', 'WEAK'
    if kind == 'house': return tail(onset(load('firehouse-take')), 0.12), 'kept firehouse-take from its blow, 0.12 s', ''
    if kind == 'target': return tail(load('pin-target'), 0.09), 'kept pin-target, 90 ms', ''
    if kind == 'wall': return tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07), 'wall-knock: kept drop-target.2 under 3 kHz, 70 ms', ''
    if kind == 'wood floor': return tail(load('ball-drop'), 0.11), 'kept ball-drop, 0.11 s', ''
    if kind == 'carpet': return mix(tail(filt(load('ball-drop'), 'lowpass', 500), 0.11), tail(filt(load('stamp'), 'lowpass', 260), 0.09)), 'kept ball-drop under 500 Hz with the low of kept stamp', ''
    if kind == 'glass floor': return mix(tail(load('ball-drop'), 0.06), tail(filt(load('arena-split'), 'highpass', 1000), 0.08) * g(-3)), 'kept ball-drop (60 ms) with kept arena-split over 1 kHz', 'WEAK'
    if kind == 'rail': return mix(tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07), tail(load('reel-stop'), 0.035) * g(-3)), 'rail-knock: kept drop-target.2 under 3 kHz with the front of kept reel-stop', 'WEAK'
    if kind == 'lamp': return mix(tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07), electric_tick() * g(-3)), 'lamp-knock: kept drop-target.2 under 3 kHz with kept flasher, 20 ms', 'WEAK'
    if kind == 'sill': return mix(tail(load('ball-drop'), 0.10), tail(filt(load('stamp'), 'lowpass', 260), 0.09) * g(float(os.environ.get('PIN_SILL_LOW', '-3')))), 'sill-bounce: kept ball-drop (0.10 s) with the low of kept stamp', 'WEAK'
    if kind == 'flipper bat': return load('flipper.1'), 'flipper-bat: kept flipper.1, whole', ''
    if kind == 'flipper wake': return load('flipper.2'), 'flipper-wake: kept flipper.2, whole', 'WEAK'
    if kind == 'flipper dead': return tail(filt(load('flipper.3'), 'lowpass', 1500), 0.12), 'flipper-dead: kept flipper.3 under 1,500 Hz, 0.12 s', 'WEAK'
    if kind == 'flipper thud': return tail(filt(load('flipper.1'), 'lowpass', 400), 0.12), 'flipper-thud: kept flipper.1 under 400 Hz, 0.12 s', 'WEAK'
    if kind == 'globe': kn = tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07); gl = tail(filt(load('doors-slam'), 'highpass', 1000), 0.08); return mix(kn, gl * g(db(kn[:1152]) - 3 - db(gl[:1152]))), 'globe-knock: kept drop-target.2 under 3 kHz with the glass of kept doors-slam over 1 kHz, 80 ms', 'WEAK'
    if kind == 'wire': return electric_tick(), 'spark-tick: kept flasher, 20 ms', ''
    if kind in ('gate', 'pipe'): return tail(onset(load('inbox-take')), 0.08), 'kept inbox-take from its blow, 80 ms', ''
    if kind == 'plunger': return tail(load('plunger'), 0.15), 'kept plunger, 0.15 s', ''
    if kind == 'steel out': return tail(onset(load('tier-fall')), 0.12), 'steel-out: kept tier-fall from its landing, 0.12 s', ''
    if kind == 'steel gone' and os.environ.get('PIN_DRAIN_LOUD', '') == '1': x = load('drain'); i = int(np.argmax(np.abs(x) > 0.3 * np.abs(x).max())); x = x[max(0, i - 24):].copy(); x[:24] *= np.linspace(0, 1, 24); return tail(x, 0.25), 'steel-gone: kept drain from where it grows loud, 0.25 s at most', ''
    if kind == 'steel gone': return tail(load('drain'), 0.25), 'steel-gone: kept drain, its front, 0.25 s at most', ''
    if kind == 'steel home': return tail(onset(load('firehouse-take')), 0.15), 'steel-home: kept firehouse-take from its blow, 0.15 s', ''
    if kind == 'drop target': return tail(load('drop-target.1'), 0.09), 'kept drop-target.1, 90 ms', ''
    if kind == 'post': return tail(filt(load('drop-target.2'), 'lowpass', 1500), 0.05), 'post-knock: kept drop-target.2 under 1,500 Hz, 50 ms', 'WEAK'
    if kind == 'glass wall': kn = tail(filt(load('pin-target'), 'highpass', 1200), 0.09); gl = tail(filt(load('doors-slam'), 'highpass', 1000), 0.08); return mix(kn, gl * g(db(kn[:1152]) - 3 - db(gl[:1152]))), 'police-knock: kept pin-target over 1,200 Hz with the glass of kept doors-slam over 1 kHz, 90 ms', 'WEAK'
    if kind == 'wing torn': WL = float(os.environ.get('PIN_WING_LEN', '0.11')); kb = tail(filt(load('keys-break'), 'highpass', 2500), WL); gl = tail(filt(load('arena-split'), 'highpass', 3000), WL); return mix(kb, gl * g(db(kb[:1152]) - 3 - db(gl[:1152]))), 'wing-torn: kept keys-break over 2,500 Hz with the glass of kept arena-split over 3 kHz, %d ms' % round(WL * 1000), 'WEAK'
    if kind == 'steel tip': return tail(filt(load('healthbar-drop'), 'lowpass', 1200), 0.03), 'steel-tip: kept healthbar-drop under 1,200 Hz, 30 ms', 'WEAK'
    if kind in ('steel on steel', 'steel ball'): return mix(tail(load('healthbar-drop'), 0.12), tail(load('pin-target'), 0.09) * g(-3)), 'kept healthbar-drop with kept pin-target', ''
    return tail(load('pin-target'), 0.09), 'kept pin-target, 90 ms (THE KIND STRUCK IS NOT IN THE TABLE)', 'WEAK'
LEAST = float(os.environ.get('PIN_LEAST', '0')); N = len(lay); t3 = lambda m, n: db(m[n * SPF:(n + 3) * SPF]); t1 = lambda m, n: db(m[n * SPF:(n + 1) * SPF]); fr = take['frames']
def clicks(m): return {k: [fr[k], db(m[fr[k] * SPF:fr[k] * SPF + 1152]), round(db(m[fr[k] * SPF:fr[k] * SPF + 1152]) - max(t1(m, n) for n in range(fr[k] - 6, fr[k])), 1)] for k in ('click1', 'click2', 'click3') if k in fr}
RISE = float(os.environ.get('PIN_RISE', '0')); RUP = float(os.environ.get('PIN_RISE_UP', '6')); SQMOST = float(os.environ.get('PIN_RISE_SQUEEZE', '4')); HAM = [k for k in ('houseSlam', 'houseThump.1', 'houseThump.2', 'houseThump.3', 'houseKick') if k in fr]; WIN = os.environ.get('PIN_RISE_WIN', '') == '1'; AHEAD = (2880 if WIN else SPF) if RISE > 0 else 0; NEAR = (8 if WIN else 3) * SPF; SMIN = [0.0]; GIVE = float(os.environ.get('PIN_GIVE', '0')) if WIN else 0.0; HARD = set(q for q in os.environ.get('PIN_RISE_HARD', '').split(',') if q) if WIN else set(); HUP = float(os.environ.get('PIN_RISE_HARD_UP', '6')); HSQ = float(os.environ.get('PIN_RISE_HARD_SQUEEZE', '6')); CAIM = float(os.environ['PIN_CATCH_AIM']) if os.environ.get('PIN_CATCH_AIM') and WIN else None; CTOL = float(os.environ.get('PIN_CATCH_TOL', '0.2' if WIN else '0.1')); HGAP = int(os.environ.get('PIN_RISE_HARD_GAP', '0')) if WIN else 0; HARD = HARD or ({'*'} if HGAP else set()); DOWNMOST = float(os.environ.get('PIN_RUNG_DOWN', '3')); EATMOST = int(float(os.environ.get('PIN_RISE_HARD_EAT', '25')) * 48); SHORTMOST = float(os.environ.get('PIN_RISE_HARD_SHORT', '0')); ONE = dict(q.split('=') for q in os.environ.get('PIN_ONE', '').split(',') if '=' in q)
def rise_win(m, n):
    t = n * SPF; b = m[max(0, t - 2880):max(1, t - 480)]; cq = np.r_[0, np.cumsum(m[t:t + 1921] ** 2)]; a = max((cq[i + 960] - cq[i]) / 960 for i in range(0, max(1, len(cq) - 960), 48))
    return float(10 * np.log10(a + 1e-12) - 10 * np.log10((b ** 2).mean() + 1e-12))
def env(at, ln, d, ahead=0):
    a, h, rl = (960 if WIN and ahead >= 2880 else 96), int(np.clip(ln, 1152, 4800)) + ahead, 1440; e = np.r_[0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a), np.ones(h), 0.5 + 0.5 * np.cos(np.pi * np.arange(rl) / rl)] * -d; i = at - a - ahead
    if i < 0: e = e[-i:]; i = 0
    return i, e[:N - i]
def render(cs, bed0):
    S = np.zeros(N)
    for c in cs: c['cutby'] = 0.0
    for c in cs:
        if c['duck'] > 0: i, e = env(c['at'], c['len'], c['duck'], 0 if (c['row'] or {}).get('inrung') else AHEAD); S[i:i + len(e)] += e; c['env'] = (i, e); c['env0'] = env(c['at'], c['len'], c['duck'])
        else: c['env'] = None
    G = np.zeros(N)
    for c in cs:
        if GIVE > 0 and c.get('give', 0.0) > 0: i, e = env(c['at'], c['len'], c['give'], 0 if (c['row'] or {}).get('inrung') else AHEAD); G[i:i + len(e)] += e; c['genv'] = (i, e); c['genv0'] = env(c['at'], c['len'], c['give'])
        else: c['genv'] = None
    SMIN[0] = float(S.min())
    out = bed0 * g(np.maximum(S, -DUCKMOST) if WIN else S)
    for c in cs:
        at, x = c['at'], c['x']; Sk = S[at:at + len(x)].copy()
        if c['hold']: Sk[:] = 0
        else:
            for o in cs:
                if o['env'] is not None and (o['at'] <= at or (AHEAD and o['at'] - at < NEAR)):
                    i, e = o['env']; lo, hi = max(i, at), min(i + len(e), at + len(x))
                    if hi > lo: Sk[lo - at:hi - at] -= e[lo - i:hi - i]
                    if o['at'] > at:
                        i, e = env(o['at'], o['len'], o['duck'], int(np.clip(o['at'] - at - max(1152 if c.get('isrung') else 480, (2400 if WIN and c.get('isrung') else 1152) - o.get('eat', 0)) - 96, 0, AHEAD)) if o['env'][0] < o['env0'][0] else 0); lo, hi = max(i, at), min(i + len(e), at + len(x))
                        if hi > lo: Sk[lo - at:hi - at] += e[lo - i:hi - i]
        if WIN: Sk = np.clip(Sk, -DUCKMOST, 0.0)
        for o in cs if WIN and not c['hold'] else []:
            sh = o.get('short', 0.0)
            if sh > 0 and at < o['at'] and o['at'] - at < NEAR:
                keep = max(1152 if c.get('isrung') else 480, (2400 if c.get('isrung') else 1152) - o.get('eat', 0)); s0 = max(at + keep, o['at'] - 3840); a = 960 if s0 == o['at'] - 3840 else 240; i0 = s0 - at
                if i0 < len(x): e = np.full(len(x) - i0, -sh); k = min(a, len(e)); e[:k] = -sh * (0.5 - 0.5 * np.cos(np.pi * np.arange(k) / a)); Sk[i0:] += e; c['cutby'] = max(c.get('cutby', 0.0), sh)
        if GIVE > 0 and not c['hold']:
            Gk = G[at:at + len(x)].copy()
            for o in cs:
                if o['genv'] is not None and (o['at'] <= at or o['at'] - at < NEAR):
                    i, e = o['genv']; lo, hi = max(i, at), min(i + len(e), at + len(x))
                    if hi > lo: Gk[lo - at:hi - at] -= e[lo - i:hi - i]
                    if o['at'] > at:
                        i, e = env(o['at'], o['len'], o['give'], int(np.clip(o['at'] - at - (2400 if c.get('isrung') else 1152) - 96, 0, AHEAD)) if o['genv'][0] < o['genv0'][0] else 0); lo, hi = max(i, at), min(i + len(e), at + len(x))
                        if hi > lo: Gk[lo - at:hi - at] += e[lo - i:hi - i]
            Sk = Sk + np.clip(Gk, -GIVE, 0.0)
        up = np.full(len(x), g(c['up']))
        if c['len'] > len(x) and len(x) > 2400: up[-2400:] = 1.0 + (g(c['up']) - 1.0) * np.linspace(1, 0, 2400)
        c['part'] = x * up * g(Sk); out[at:at + len(x)] += c['part']
    return out
def measure(cs, out, gn=None):
    for c in cs:
        if c['row'] is None: continue
        at = c['at']; p = np.zeros(1152); q = c['part'][:1152] * (gn[at:at + len(c['part'][:1152])] if gn is not None else 1.0); p[:len(q)] = q; seg = out[at:at + 1152]
        c['row']['rise'] = round(rise_win(out, c['row']['n']), 1) if WIN else round(t1(out, c['row']['n']) - t1(out, max(0, c['row']['n'] - 1)), 1); c['row']['over_1f'] = round(db(p[:800]) - db((seg - p[:len(seg)])[:800]), 1); c['row']['stem_db'] = db(p[:len(seg)]); c['row']['over_db'] = round(db(p[:len(seg)]) - db(seg - p[:len(seg)]), 1)
    byn = {}
    for c in cs:
        if c['row'] is not None: byn.setdefault(c['row']['n'], []).append(c)
    for n, grp in byn.items():
        if len(grp) < 2: continue
        a0 = min(c['at'] for c in grp); seg = out[a0:a0 + 1152]; gp = np.zeros(len(seg))
        for c in grp:
            q = c['part'] * (gn[c['at']:c['at'] + len(c['part'])] if gn is not None else 1.0); o = c['at'] - a0; q = q[:max(0, len(seg) - o)]; gp[o:o + len(q)] += q
        for c in grp: c['row']['grp_db'] = round(db(gp) - db(seg - gp), 1); c['row']['with'] = [x['row']['names'][0] for x in grp if x is not c]
RHOLD = os.environ.get('PIN_RUNG_HOLD', '') == '1'; SAME = dict(q.split('=') for q in os.environ.get('PIN_SAME', '').split(',') if '=' in q); UPBY = {a: float(b) for a, b in (q.split('=') for q in os.environ.get('PIN_UP_BY', '').split(',') if '=' in q)}; CSTEP = float(os.environ.get('PIN_CATCH_STEP', '0')); BODY = [q for q in os.environ.get('PIN_BAT_BODY', '').split(':') if q]; EATAT = float(os.environ.get('PIN_EAT_AT', '999')); SILLLEN = float(os.environ.get('PIN_SILL_LEN', '0')); CATS = sorted((k for k in fr if re.match(r'^doorCatch(\.\d+)?$', k)), key=lambda k: fr[k]); layer = np.zeros(N); added = []; LANE = []; LSTEP = 1.0; SQAT = []; BATS = []; BAT1 = float(os.environ.get('PIN_BAT', '-13')); BSTEP = float(os.environ.get('PIN_BAT_STEP', '2')); SILLU = float(os.environ.get('PIN_SILL_UNDER', '-1')); CK6 = sorted((fr[k], k) for k in ('click1', 'click2', 'click3') if k in fr); RUNGS = [k for k in ('plungerBlow', 'doorStrike', 'doorThrow', 'tripleKick', 'houseKick', 'signHit', 'steelHit', 'rampThrow', 'hqStrike') if k in fr] + sorted((k for k in fr if re.match(r'^doorCatch(\.\d+)?$', k)), key=lambda k: fr[k]) + [k for k in ('windowsRoof',) if k in fr]; RUNGS = sorted(RUNGS + [k for k in os.environ.get('PIN_RUNGS', '').split(',') if k in fr and k not in RUNGS], key=lambda k: fr[k]) if os.environ.get('PIN_RUNGS') else RUNGS; DUCKBY = {a: float(b) for a, b in (q.split('=') for q in os.environ.get('PIN_DUCK_BY', '').split(',') if '=' in q)}; STEPS = [(q.split(':')[0].split('+'), float(q.split(':')[1])) for q in os.environ.get('PIN_STEPS', '').split(',') if ':' in q]; before_click = []
for r in rows: r['duck'] = 0.0; r['up'] = 0.0
need = lambda r: 99.0 if r.get('kind0') in ROWS12.values() else max(r['over_db'], r.get('grp_db', -99.0)) if r.get('with') else r['over_db']; DUCKMOST = float(os.environ.get('PIN_DUCK_MOST', '9')); UPMOST = 12.0; SOFT = -30.0
for r in rows: r['hard'] = bool(set(r['names']) & HARD) or (HGAP > 0 and r['kind'] != 'window' and r['n'] - max([q['n'] for q in rows if q['n'] < r['n']] + [-99]) >= HGAP); r['close'] = any(0 < r['n'] - q['n'] <= 2 for q in rows); r['rattle'] = (r['kind'] == 'cup' or bool(r.get('kind0'))) and r['close']; r['inrung'] = next((k for k in RUNGS if 0 < r['n'] - fr[k] <= 2), None)
want = lambda r: 99.0 if r.get('kind0') in ROWS12.values() else min(need(r), r['rise'] - RISE + LEAST) if RISE > 0 and not r['rattle'] and not r['inrung'] and 'rise' in r else need(r)
under0 = sum(1 for r in rows if r['over_db'] is not None and r['over_db'] < LEAST)
if MODE == 'lay':
    cs = [{'at': p['at'], 'x': p['x'][:max(0, N - p['at'])], 'len': p['len'], 'row': p['row'], 'hold': p['cue'] == 'the click', 'duck': 0.0, 'up': 0.0} for p in puts if p['used'] or p['cue'] == 'the click']
    for j, r in enumerate([r for r in rows if r['cue'] is None]):
        x, label, flag = recipe(r['kind'], j, any('Sling' in q for q in r['names'])); at = r['n'] * SPF; seg = lay[at:at + 1152]; aim = float(np.clip(db(seg) + 3.0, -20.0 if r['kind'] == 'sling' else -34.0, -16.0 if r['kind'] == 'sill' else -18.0)); aim = BAT1 + BSTEP * len(BATS) if r['kind'] == 'flipper bat' else aim; aim = next((q['stem_db'] - SILLU for q in rows if q['n'] == r['n'] - 2 and q['kind'] == 'house' and q.get('stem_db') is not None), aim) if r['kind'] == 'sill' else aim; aim = min(aim, float(os.environ.get('PIN_TIP', '-25'))) if r['kind'] == 'steel tip' else aim; aim = float(os.environ.get('PIN_WING', aim)) if r['kind'] == 'wing torn' else aim; BATS += [aim] if r['kind'] == 'flipper bat' else []; aim = max(aim, LANE[-1] + LSTEP) if r['kind'] == 'lamp' and LANE else aim; LANE += [aim] if r['kind'] == 'lamp' else []; x = tail(x, min(len(x) / SR, (min([q['n'] for q in rows if q['n'] > r['n']] + [N // SPF]) - r['n']) / FPS)) if (RISE > 0 and r['kind'] == 'sill') or r['kind'] == 'steel gone' or (HARD and r['kind'] == 'flipper bat') else x; x = tail(x, min(len(x) / SR, SILLLEN)) if SILLLEN > 0 and r['kind'] == 'sill' else x; x = x * g(aim - db(x[:1152])); bb = tail(filt(load(BODY[0]), 'lowpass', float(BODY[1])), float(BODY[2])) if BODY and r['kind'] == 'flipper bat' else None; bb = bb * g(float(BODY[3]) + float(BODY[4]) * (len(BATS) - 1) - db(bb[:2400])) if bb is not None else None; bb = np.concatenate([np.zeros(int(float(BODY[6]) / 1000 * SR)), bb]) if bb is not None and len(BODY) > 6 else bb; x = max((mix(x, bb), mix(x, -bb)), key=lambda q: db(q[:1152])) if bb is not None else x; x = x * g(min(0.0, float(BODY[5]) - float(20 * np.log10(np.abs(x).max() + 1e-9)))) if bb is not None and len(BODY) > 5 else x; label = label + ' over a body of kept %s under %s Hz, %s s' % tuple(BODY[:3]) if bb is not None else label; label = label + ', the body %s ms behind the crack' % BODY[6] if bb is not None and len(BODY) > 6 else label; x = x[:N - at]; src = next((p for p in puts if p['used'] and p['row'] is not None and p['row']['names'][0] == SAME.get(r['names'][0])), None)
        if src is not None: at = r['n'] * SPF + src['at'] - src['row']['n'] * SPF; x = src['x'][:N - at].copy(); label = 'the same cue as %s: %s' % (SAME[r['names'][0]], src['cue']); flag = ''
        nxt = next(((cf, k) for cf, k in CK6 if cf > r['n']), None)
        late = r.get('kind0') in ROWS12.values(); layer[at:at + len(x)] += 0.0 if late else x; r.update(cue=label, by='contact layer', at=at, note=('UNHEARD and WEAK' if flag else 'UNHEARD')); added.append(r); cs.append({'at': at, 'x': np.zeros(len(x)) if late else x, 'len': len(x), 'row': r, 'hold': False, 'duck': 0.0, 'up': 0.0}); cs[-1].update({'late': x} if late else {})
    SP = os.environ.get('PIN_SMALL_PAY', ''); SPD = float(os.environ.get('PIN_SMALL_PAY_DB', '-18')); small = None
    if SP in fr:
        told = os.environ.get('PIN_SMALL_PAY_TOLD', '') == '1'; a0 = (fr[SP] + (int(os.environ.get('PIN_SMALL_PAY_AFTER', '4')) if told else 3)) * SPF; a1 = min([r['n'] for r in rows if r['n'] > fr[SP]] + [N // SPF]) * SPF; x = tail(onset(load('coins.1')), (a1 - a0) / SR)[:a1 - a0]
        if told: x = onset(load('coins.1'))[:a1 - a0].copy(); x[-48:] *= np.linspace(1, 0, 48)
        x = x * g(SPD - db(x)); layer[a0:a0 + len(x)] += x; small = (a0, len(x))
        if told: sprow = {'n': a0 // SPF, 'names': ['the small pay'], 'kind': 'pay', 'by': 'contact layer', 'rattle': False, 'close': False, 'hard': False, 'inrung': None, 'duck': 0.0, 'up': 0.0}; cs.append({'at': a0, 'x': x, 'len': len(x), 'row': sprow, 'hold': False, 'duck': 0.0, 'up': 0.0})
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
    def fin():
        o = render(cs, bed0); q = None; d = 0.0
        if float(20 * np.log10(np.abs(o).max())) > -1.48: f, d = limit(o, -1.5); q = np.where(np.abs(o) > 1e-9, f / np.where(np.abs(o) > 1e-9, o, 1.0), 1.0); SQAT[:] = [int(np.argmin(q)) // SPF]; o = f
        measure(cs, o, q); return o, q, d
    for k in RUNGS:
        here = [c for c in cs if fr[k] * SPF - 480 <= c['at'] < (fr[k] + 1) * SPF and not c['hold']]
        if here: max(here, key=lambda c: db(c['x'][:2400]))['isrung'] = True
    for c in cs:
        dm = [DUCKBY[q] for q in (c['row'] or {}).get('names', []) if q in DUCKBY]
        if dm: c['dmin'] = min(DUCKMOST, dm[0]); c['duck'] = c['dmin']
    out, gn, dip = fin(); under1 = sum(1 for r in rows if r['over_db'] < LEAST)
    for c in cs: c['soft'] = c['row'] is not None and c['row']['stem_db'] < SOFT
    pass; rung_up = {}; rung_none = []; held = []
    TOL = 0.05 if WIN else 0.1; GIVEN = set(); RAIM = {a: float(b) for a, b in (q.split('=') for q in os.environ.get('PIN_RUNG_AIM', '').split(',') if '=' in q)}; aim3 = lambda k: CAIM - CSTEP * (len(CATS) - 1 - CATS.index(k)) if CAIM is not None and k.startswith('doorCatch') else RAIM[k] if k in RAIM else t3(lay, fr[k]); off = lambda: [k for k in RUNGS if aim3(k) - t3(out, fr[k]) >= TOL or ((k in rung_up or HARD) and t3(out, fr[k]) - aim3(k) >= TOL)]
    def rung_hit(k): n = fr[k]; here = [c for c in cs if n * SPF - 480 <= c['at'] < (n + 1) * SPF and not c['hold']]; return max(here, key=lambda c: db(c['x'][:2400])) if here else None
    for step in range(90 if HARD else 60 if WIN else 36):
        low = [c for c in cs if c['row'] is not None and want(c['row']) < LEAST]; fell = off(); deep = [c for c in cs if c['row'] is not None and (c['duck'] > c.get('dmin', 0.0) or c.get('give', 0.0) > 0 or c.get('short', 0.0) > 0 or (c['up'] > 0 and not c.get('rung'))) and want(c['row']) > LEAST + (0.4 if c.get('short', 0.0) > 0 else 1.0)] if step < (60 if HARD else 30) else []
        hl = []
        for a, b in zip(HAM, HAM[1:]):
            gap = t3(out, fr[a]) + 0.2 - t3(out, fr[b]); c = rung_hit(b)
            if RISE > 0 and gap > 0 and c is not None and c['up'] < UPMOST and b not in RUNGS: c['up'] = min(UPMOST, c['up'] + gap + 0.2); c['rung'] = True; hl.append(c)
        sil = sorted((c for c in cs if c['row'] is not None and c['row']['kind'] == 'sill'), key=lambda c: c['at']); bt = sorted((c for c in cs if c['row'] is not None and c['row']['kind'] == 'flipper bat'), key=lambda c: c['at']) if HARD else []
        for a, b in zip(sil, sil[1:]):
            gap = a['row']['stem_db'] + 0.3 - b['row']['stem_db']
            if RISE > 0 and gap > 0 and b['up'] < UPMOST: b['up'] = min(UPMOST, b['up'] + gap + 0.1); b['rung'] = True; hl.append(b)
        for grp, stp in STEPS:
            ch = [next((c for c in cs if c['row'] is not None and q in c['row']['names']), None) for q in grp]
            for a, b in zip(ch, ch[1:]):
                gap = (a['row']['stem_db'] + stp - b['row']['stem_db']) if a is not None and b is not None else 0.0
                if gap > 0.05 and b['up'] < UPMOST: b['up'] = min(UPMOST, b['up'] + gap + 0.1); b['rung'] = True; hl.append(b)
        if not low and not fell and not deep and not hl: break
        for c in deep:
            d = want(c['row']) - LEAST - (0.2 if c.get('short', 0.0) > 0 else 0.5)
            if c.get('give', 0.0) > 0: c['give'] = max(0.0, c['give'] - d); continue
            if c.get('short', 0.0) > 0: c['short'] = max(0.0, c['short'] - d); continue
            if c['duck'] > 0 and (c.get('rung') or not (c['soft'] and c['up'] > 0)): c['duck'] = max(c.get('dmin', 0.0), c['duck'] - (0.5 * d if c.get('rung') else d))
            elif not c.get('rung'): c['up'] = max(0.0, c['up'] - d)
        for c in low:
            nd = LEAST - want(c['row'])
            fr1 = c['row']['n'] * SPF; sqz = need(c['row']) >= LEAST and gn is not None and float(20 * np.log10(gn[fr1:fr1 + SPF].min())) < -SQMOST; cap = UPMOST if need(c['row']) < LEAST else c['up'] if sqz else min(UPMOST, RUP); nd = nd if need(c['row']) < LEAST else min(nd, 0.7)
            hard = c['row'].get('hard') and need(c['row']) >= LEAST
            if hard: cap = min(HUP if float(20 * np.log10(gn[fr1:fr1 + SPF].min())) >= -HSQ or gn is None else c['up'], max(0.0, -1.5 + HSQ - float(20 * np.log10(np.abs(c['x']).max() + 1e-9)))) if gn is not None else HUP
            elif WIN and (c['row']['kind'] in ('house', 'sill', 'flipper bat') or c['row']['close']) and need(c['row']) >= LEAST: cap = c['up']
            if hard and c in bt[:-1]: cap = min(cap, c['up'] + max(0.0, bt[bt.index(c) + 1]['row']['stem_db'] - 0.3 - c['row']['stem_db']))
            ub = [UPBY[q] for q in c['row']['names'] if q in UPBY]; cap = ub[0] if ub and need(c['row']) >= LEAST else cap
            if RHOLD and c.get('isrung'): cap = min(cap, c['up'])
            if c['soft'] and c['up'] < cap and not c.get('fixed'): c['up'] = min(cap, c['up'] + nd + 0.3)
            elif (step < 14 or c.get('rung')) and c['duck'] < DUCKMOST: c['duck'] = min(DUCKMOST, c['duck'] + nd + 0.5)
            elif GIVE > 0 and c['duck'] >= DUCKMOST and c.get('give', 0.0) < GIVE: c['give'] = min(GIVE, c.get('give', 0.0) + nd + 0.5)
            elif hard and c['duck'] >= DUCKMOST and c.get('short', 0.0) >= EATAT and c.get('eat', 0) < min(EATMOST, 240): c['eat'] = c.get('eat', 0) + 240; GIVEN.update(k for k in RUNGS if 0 < c['row']['n'] - fr[k] <= 7)
            elif hard and c['duck'] >= DUCKMOST and c.get('short', 0.0) < SHORTMOST: c['short'] = min(SHORTMOST, c.get('short', 0.0) + nd + 0.5)
            elif c['up'] < cap and not c.get('fixed'): c['up'] = min(cap, c['up'] + nd + 0.3)
            elif hard and c.get('eat', 0) < EATMOST: c['eat'] = c.get('eat', 0) + 240; GIVEN.update(k for k in RUNGS if 0 < c['row']['n'] - fr[k] <= 7)
            if WIN and not c.get('rung') and not hard: c['up'] = min(c['up'], max(0.0, -1.5 + (HSQ if ub else SQMOST) - float(20 * np.log10(np.abs(c['x']).max() + 1e-9))))
        if low or deep or hl: out, gn, dip = fin(); fell = off()
        for k in RUNGS:
            n = fr[k]
            if t3(out, n) - aim3(k) >= 0.1 and rung_up.get(k, 0.0) <= 0.0:
                for c in cs:
                    if c['up'] > 0 and c is not rung_hit(k) and c['at'] < (n + 3) * SPF and c['at'] + len(c['x']) > n * SPF: c['up'] = 0.0; c['fixed'] = True; held.append([c['row']['n'], c['row']['names'], k] if c['row'] is not None else [c['at'] // SPF, [], k]); fell = fell or [k]
        for k in fell:
            c = rung_hit(k); n = fr[k]
            if c is None or (c['up'] >= 12.0 and t3(out, n) < aim3(k)) or (HARD and gn is not None and t3(out, n) < aim3(k) and float(20 * np.log10(gn[n * SPF:(n + 3) * SPF].min())) < -HSQ): rung_none.append(k); continue
            w = slice(n * SPF, (n + 3) * SPF); ph = np.zeros(N); ph[c['at']:c['at'] + len(c['part'])] = c['part'] * (gn[c['at']:c['at'] + len(c['part'])] if gn is not None else 1.0); P1 = float((out[w] ** 2).mean()); PH = float((ph[w] ** 2).mean()) + 1e-15; P0 = float((lay[w] ** 2).mean()) if not HARD else 10 ** (aim3(k) / 10); rest = max(P1 - PH, 0.0)
            add = float(np.clip(10 * np.log10(max(P0 - rest, 1e-15) / PH), -6.0, 6.0)); lack = aim3(k) - t3(out, n); add = lack if HARD and (add * lack < 0 or rest <= 0.0) else add; c['up'] = float(np.clip(c['up'] + add, -DOWNMOST if HARD else 0.0, 12.0)); c['rung'] = True; rung_up[k] = round(c['up'], 1)
        if fell: out, gn, dip = fin()
    if os.environ.get('PIN_SHORT_POLISH', '') == '1':
        ok0 = {id(c) for c in cs if c['row'] is not None and want(c['row']) < LEAST}; off0 = set(off()); bad = lambda: bool(set(off()) - off0) or any(id(c) not in ok0 for c in cs if c['row'] is not None and want(c['row']) < LEAST)
        for c in sorted((c for c in cs if c.get('short', 0.0) >= 10 and os.environ.get('PIN_SHORT_EAT', '') == '1'), key=lambda c: c['at']):
            s0 = c['short']; e0 = c.get('eat', 0); done = False
            for e in (e0 + 240, e0 + 480):
                if e > EATMOST or done: break
                for s in (0.0, 0.25 * s0, 0.5 * s0):
                    c['eat'] = e; c['short'] = s; out, gn, dip = fin()
                    if not bad(): done = True; break
                    c['eat'] = e0; c['short'] = s0
        for c in sorted((c for c in cs if c.get('short', 0.0) > 0), key=lambda c: c['at']):
            s0 = c['short']
            for s in (0.0, 0.25 * s0, 0.5 * s0, 0.75 * s0):
                c['short'] = s; out, gn, dip = fin()
                if not bad(): break
                c['short'] = s0
        out, gn, dip = fin()
    for c in cs:
        if 'late' in c: c['x'] = c.pop('late'); out, gn, dip = fin()
    full = out; pk = float(20 * np.log10(np.abs(full).max()))
    for c in cs:
        if c['row'] is not None: c['row']['duck'] = round(c['duck'], 1); c['row']['up'] = round(c['up'], 1)
    sf.write(OUTW, np.stack([full, full], 1), SR, subtype='PCM_16'); b = open(OUTW, 'rb').read()
    moved = {k: [v, t3(lay, v), t3(full, v), round(t3(full, v) - t3(lay, v), 1)] for k, v in sorted(fr.items(), key=lambda kv: kv[1]) if v + 3 <= N // SPF and abs(t3(full, v) - t3(lay, v)) >= 0.1}
    cc = fr.get('cupCatch', fr.get('launch', 0)); NFR = N // SPF
    head = {'file': OUTW, 'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'md5': hashlib.md5(b).hexdigest(), 'peak dBFS': round(float(20 * np.log10(np.abs(full).max())), 2), 'peak of the lay read': round(float(20 * np.log10(np.abs(lay).max())), 2), 'limiter deepest dB on the file written': round(dip, 2), 'cues laid by the contact layer': len(added),
            'the least a cue may read against the lay without it, dB': LEAST, 'cues under it on the lay read': under0, 'cues under it with the contact layer, before any ducking': under1, 'cues ducked under': sum(1 for c in cs if c['duck'] > 0), 'deepest duck dB': max([c['duck'] for c in cs] + [0.0]), 'no duck deeper than, dB': DUCKMOST, 'cues very soft alone (under %g dBFS in their first 24 ms), raised before any ducking: frame, name, raised dB' % SOFT: [[c['row']['n'], c['row']['names'][0], round(c['up'], 1)] for c in cs if c.get('soft')], 'cues raised': sum(1 for c in cs if c['up'] > 0), 'most raised dB': max([c['up'] for c in cs] + [0.0]),
            'the duck': 'what lies under a cue is lowered from 2 ms before its front, for its length (not under 24 ms, not over 100 ms), and let back over 30 ms; a cue that began before it is lowered with the bed; a cue that begins on it or after it is not; the clicks are never lowered',
            'THE LADDER: name, frame, three frames on the lay read, on the file written, the move': [[k, fr[k], t3(lay, fr[k]), t3(full, fr[k]), round(t3(full, fr[k]) - t3(lay, fr[k]), 1)] for k in RUNGS], 'rungs lowered by the ducking and brought back by raising their hit: the raise, dB': rung_up, 'cues not raised because raising them lifted a rung: frame, names, the rung': held, 'rungs lowered that have no hit of their own to raise, or whose hit is raised as far as the tool goes': sorted(set(rung_none)), 'contacts that sound inside the six frames before a click: frame, names, laid by, the click': before_click, 'names whose three frames moved by 0.1 dB or more: frame, on the lay read, on the file written, the move': moved, 'the clicks on the lay read: frame, its 24 ms, over the loudest of the six frames before': clicks(lay), 'the clicks on the file written': clicks(full),
            'Test A on the file written: runs of 0.3 s under -40 (empty is clean)': test_a(full, cc / 60, (NFR - 4) / 60)}
else: head = {'the least a cue may read against the lay without it, dB': LEAST, 'cues under it on the lay read': under0}
un = [r for r in rows if r['cue'] is None or r['stem_db'] is None or r['stem_db'] <= FLOOR]; kinds = {}; low = [r for r in rows if r not in un and need(r) < LEAST]; wth = [r for r in rows if r not in un and r not in low and r['over_db'] < LEAST]
for r in wth: r['note'] = (r['note'] or '') + '; sounds with ' + ', '.join(r['with'])
for r in un: kinds[r['kind']] = kinds.get(r['kind'], 0) + 1
rep = dict(head, **{'take json sha256': TAKE, 'lay read': LAYIN, 'lay read sha256': hashlib.sha256(open(LAYIN, 'rb').read()).hexdigest(), 'mode': MODE, 'the rule': 'a contact is sounded when a cue that serves the kind of thing struck begins on its frame (or up to 10 ms before it), one cue to one contact, and that cue alone reads over %d dBFS in its first 24 ms' % FLOOR, 'contacts': len(rows), 'sounded': len(rows) - len(un), 'unsounded': len(un), 'unsounded by kind': kinds, 'stand clear alone': len(rows) - len(un) - len(low) - len(wth), 'sound with another contact on their frame, the two together clear': len(wth), 'not reached': len(low), 'cue buffers the tool does not know': sorted(strange),
       'rows': [{'frame': r['n'], 'ball': r['ball'], 'strikes': r['strikes'], 'kind': r['kind'], 'names': r['names'], 'cue': r['cue'], 'laid by': r['by'], 'cue alone, its first 24 ms, dBFS': r['stem_db'], 'the cue over the lay without it, dB': r['over_db'], 'sounds with': r.get('with') or [], 'the cues of its frame together over the rest, dB': r.get('grp_db'), 'ducked under it, dB': r['duck'], 'raised, dB': r['up'], 'note': r['note']} for r in rows]})
for q, r in zip(rep['rows'], rows): q['the loudest 20 ms within 40 ms after the blow over the level from 60 to 10 ms before it, dB' if WIN else 'the rise of its frame over the frame before it, dB'] = r.get('rise'); q['one of a rattle (a blow one or two frames before it), not pushed for a rise'] = r.get('rattle')
tag = 'count' if MODE != 'lay' else 'laid'; json.dump(rep, open('contacts-%s.json' % tag, 'w'), indent=1)
L = ['| frame | ball | strikes | names | cue | laid by | cue alone, 24 ms, dBFS | over the lay without it, dB | ducked under it, dB | raised, dB | note |', '|---|---|---|---|---|---|---|---|---|---|---|']
for r in rows: L.append('| %d | %s | %s (%s) | %s | %s | %s | %s | %s | %s | %s | %s |' % (r['n'], r['ball'], r['strikes'], r['kind'], ', '.join(r['names']), r['cue'] or 'NONE', r['by'] or '', r['stem_db'] if r['stem_db'] is not None else '', r['over_db'] if r['over_db'] is not None else '', r['duck'] or '', r['up'] or '', r['note'] or 'UNSOUNDED'))
open('contacts-%s.md' % tag, 'w').write('\n'.join(L) + '\n')
for k, v in rep.items():
    if k != 'rows': print(k, ':', v)
for r in un: print('UNSOUNDED', r['n'], r['ball'], r['strikes'], r['kind'], r['names'])
for r in wth: print('SOUNDS WITH', r['n'], r['names'], 'with', r['with'], 'alone', r['over_db'], 'together', r['grp_db'], 'ducked', r['duck'], 'raised', r['up'])
for r in low: print('NOT REACHED', r['n'], r['strikes'], r['kind'], r['names'], r['over_db'], r.get('grp_db'), 'ducked', r['duck'], 'raised', r['up'], 'in its first frame alone it reads', r.get('over_1f'), 'over the rest; contacts one frame after it:', [q['names'] for q in rows if q['n'] == r['n'] + 1])
print('contacts = %d, sounded = %d, unsounded = %d, stand clear alone = %d, sound with another on their frame = %d, not reached = %d (clear is %g dB or more over all else in the cue\'s first 24 ms)' % (len(rows), len(rows) - len(un), len(un), len(rows) - len(un) - len(low) - len(wth), len(wth), len(low), LEAST))
order = []
if MODE == 'lay':
    R3 = RISE if RISE > 0 else 3.0; rs = [r for r in rows if r.get('rise') is not None]; print('THE RISE (%s, on the file written): blows = %d, rise %g dB or more = %d, under = %d; the duck begins %g ms before the blow; where ducks lie over each other the deepest the lay goes, dB = %.1f%s' % ('the loudest 20 ms within 40 ms after the blow over the level from 60 to 10 ms before it' if WIN else 'the blow\'s frame over the frame before it', len(rs), R3, sum(1 for r in rs if r['rise'] >= R3), sum(1 for r in rs if r['rise'] < R3), AHEAD / 48.0, -SMIN[0], ', held at %g' % DUCKMOST if WIN else ''))
    print('under it, not of a rattle: frame, names, rise, ducked, raised, the rung whose three frames it lies in (not pushed) :', [[r['n'], r['names'], r['rise'], r['duck'], r['up'], r['inrung']] for r in rs if r['rise'] < R3 and not r['rattle']]); print('under it, of a rattle (not pushed) :', [[r['n'], r['names'], r['rise']] for r in rs if r['rise'] < R3 and r['rattle']]); print('every rise in the take\'s order :', [[r['names'][0], r['rise']] for r in rs])
    if small and told: print('the small pay as a cue of its own: alone in its first 24 ms, over the rest there, the rise of its frame, ducked under it, raised :', [sprow.get(k) for k in ('stem_db', 'over_db', 'rise', 'duck', 'up')], '; the file\'s last frame before the next blow and the blow\'s frame :', [t1(full, (small[0] + small[1]) // SPF - 1), t1(full, (small[0] + small[1]) // SPF)])
    if small: a0, ln = small; print('the small pay (kept coins.1) after', SP, ': from frame', a0 // SPF, 'for', round(ln / SR, 3), 's; alone', round(db(layer[a0:a0 + ln]), 1), 'dBFS; the file written over the same span', round(db(full[a0:a0 + ln]), 1))
    cat = [(k, float(10 * np.log10((full[fr[k] * SPF:(fr[k] + 3) * SPF] ** 2).mean() + 1e-12))) for k in RUNGS if k.startswith('doorCatch')]; lane = [(r['names'][0], r['stem_db']) for r in rows if r['kind'] == 'lamp' and r['stem_db'] is not None]
    hurl = min([fr[k] for k in fr if re.match(r'^doorHurl(\.\d+)?$', k)] or [10 ** 9]); bout = [c for c in cat if fr[c[0]] < hurl]; top = bout[-1] if len(bout) > 1 and float(os.environ.get('PIN_CATCH_TOP', '0')) > 0 else None; bats = [(r['names'][0], r['stem_db']) for r in rows if r['kind'] == 'flipper bat' and r['stem_db'] is not None]
    order = [c[0] for c in cat if (top and c is not top and c[1] >= top[1]) or (c is not top and abs(c[1] - cat[0][1] - CSTEP * cat.index(c)) > CTOL)] + [b[0] for a, b in zip(lane, lane[1:]) if b[1] <= a[1]] + [b[0] for a, b in zip(bats, bats[1:]) if b[1] <= a[1]]
    ham = [(k, round(float(10 * np.log10((full[fr[k] * SPF:(fr[k] + 3) * SPF] ** 2).mean() + 1e-12)), 2)) for k in ('houseSlam', 'houseThump.1', 'houseThump.2', 'houseThump.3', 'houseKick') if k in fr]; order += [b[0] for a, b in zip(ham, ham[1:]) if b[1] <= a[1]]; sl = [(r['names'][0], r['stem_db']) for r in rows if r['kind'] == 'sill' and r['stem_db'] is not None]; order += [b[0] for a, b in zip(sl, sl[1:]) if b[1] <= a[1]] if RISE > 0 else []; print('the bounces on the sill, each cue alone in its first 24 ms, in their order :', sl); print('the hammer on the file written, three frames, in its order :', ham)
    print('the door\'s catches on the file written, three frames, in their order :', [[k, round(v, 2)] for k, v in cat]); print('the knocks in the lane, each cue alone in its first 24 ms, in their order :', lane); print('the flipper\'s bats, each cue alone in its first 24 ms, in their order :', bats); print('the top catch (the bout\'s last; None when all are aimed equal) :', top[0] if top else None); print('the frame where the limiter squeezes the file written most :', SQAT); print('out of order: a catch at or over the top or more than %g dB off the first, a knock, a bat or a blow of the hammer not over the one before (empty is in order) :' % CTOL, order)
    if SQAT: print('the cues that begin within two frames of it: frame, names, ducked under it, raised, the cue\'s own peak as laid dBFS :', [[c['at'] // SPF, (c['row'] or {}).get('names'), round(c['duck'], 1), round(c['up'], 1), round(float(20 * np.log10(np.abs(c['part']).max() + 1e-9)), 1)] for c in cs if abs(c['at'] // SPF - SQAT[0]) <= 2])
    if HARD: print('the blows that must rise: frame, names, rise, ducked under it, raised, the body of the blow before it shortened by (dB), how far that reaches into the kept front of the blow before it (ms) :', [[c['row']['n'], c['row']['names'], c['row']['rise'], round(c['duck'], 1), round(c['up'], 1), round(c.get('short', 0.0), 1), c.get('eat', 0) / 48.0] for c in cs if c['row'] is not None and c['row'].get('hard')])
    if HARD: print('rungs whose three frames a blow that must rise was let into: name, on the lay read, on the file written, its hit raised :', [[k, t3(lay, fr[k]), t3(out, fr[k]), rung_up.get(k, 0.0)] for k in RUNGS if k in GIVEN]); print('blows whose body is shortened for the one after: frame, names, by dB :', [[c['row']['n'], c['row']['names'], round(c['cutby'], 1)] for c in cs if c['row'] is not None and c.get('cutby', 0.0) > 0]); print('the aim of the door\'s catches over three frames (None: as the lay read has them) :', CAIM); print('blows that count as one with another (one sound, its front on the later frame) :', ONE)
    if GIVE > 0: print('where the duck was not enough the rings of the cues before give way further, the lay under them no deeper: frame, names, further dB, of at most %g :' % GIVE, [[c['row']['n'], c['row']['names'], round(c['give'], 1)] for c in cs if c['row'] is not None and c.get('give', 0.0) > 0])
sys.exit(2 if strange else 1 if un else 3 if low and MODE == 'lay' else 4 if order else 0)
