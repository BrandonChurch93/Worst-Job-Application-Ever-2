import json, numpy as np, soundfile as sf
A = '/home/user/.perplexity/attachments/bfbeaf713b804e5cb754b451b0dccb4e/'
W = '/home/user/workspace/wja-scratch/music/'
cues = json.load(open('/home/user/.perplexity/attachments/52cadce37113464bbe2a94b662d60a4b/cue-sheet-bars-and-beats.json'))
jm = json.load(open('/home/user/.perplexity/attachments/52cadce37113464bbe2a94b662d60a4b/map-55-bar-cut.json'))
bd = json.load(open(W + 'work/bands.json'))
rows = {r['bar']: r for r in bd['rows']}
x, sr = sf.read(W + 'map/decoded.wav'); x = x.mean(1)
bar1 = 0.255024; bar = 1.904995; six = bar / 16
def db(a, b):
    s = x[int(a * sr):int(b * sr)]
    return 10 * np.log10((s ** 2).mean() + 1e-12)
ref = db(bar1 + 71 * bar, bar1 + 78 * bar)
def src(r):
    if r <= 8: return r
    if r <= 44: return r + 37
    if r == 45: return None
    return r + 36
NAME = {'K': 'low (under 110 Hz)', 'k': 'soft low', 'S': 'mid (160 to 2500 Hz)', 'X': 'low and mid together', 'h': 'high only (over 6 kHz)', '.': 'nothing'}
out = []
for s in cues['scenes']:
    for c in s['cues']:
        at = c['at']; plus = at.endswith('+'); r, b = at.rstrip('+').split('.'); r = int(r); b = int(b)
        sb = src(r); cell = (b - 1) * 4 + (2 if plus else 0)
        jcell = jm['bars'][r - 1]['cells'][(b - 1) * 2 + (1 if plus else 0)]
        if sb is None:
            out.append(dict(scene=s['id'], at=at, src=None, expect=c['expect'], judge=jcell, mine='.', vals=[0, 0, 0], lvl=None, rise=None, do=c['do'][:60])); continue
        row = rows[sb]; ch = row['cells'][cell]; v = row['vals'][cell]
        t = bar1 + (sb - 1) * bar + cell * six
        lvl = db(t, t + six) - ref; rise = db(t, t + six) - db(t - six, t)
        nb = row['cells'][cell + 1] if cell < 15 else rows[sb + 1]['cells'][0] if sb < 91 else '.'
        pv = row['cells'][cell - 1] if cell > 0 else rows[sb - 1]['cells'][15] if sb > 1 else '.'
        out.append(dict(scene=s['id'], at=at, src='%d.%d%s' % (sb, b, '+' if plus else ''), t=round(t, 3), expect=c['expect'], judge=jcell, mine=ch, vals=v, lvl=round(lvl, 1), rise=round(rise, 1), before=pv, after=nb, do=c['do'][:60]))
json.dump(out, open('cmp2.json', 'w'), indent=1)
print('cues', len(out))
print('THE SEVEN (expect none)')
for o in out:
    if o['expect'] == 'none': print(o['at'], 'src', o['src'], 't', o['t'], 'judge', o['judge'], 'mine', o['mine'], NAME[o['mine']], 'L M H', o['vals'], 'level', o['lvl'], 'rise', o['rise'], 'before/after', o['before'], o['after'])
print('EXPECT A HIT (any), MY MAP HAS NOTHING OR ONLY SOFT/HIGH')
for o in out:
    if o['expect'] == 'any' and o['mine'] in '.kh': print(o['at'], 'src', o['src'], 'judge', o['judge'], 'mine', o['mine'], 'L M H', o['vals'], 'level', o['lvl'], 'rise', o['rise'], 'before/after', o.get('before'), o.get('after'), '|', o['do'])
print('EXPECT QUIET')
for o in out:
    if o['expect'] == 'quiet': print(o['at'], 'src', o['src'], 'judge', o['judge'], 'mine', o['mine'], 'L M H', o['vals'], 'level', o['lvl'], 'rise', o['rise'], '|', o['do'])
import collections
print('my cell classes under expect any', collections.Counter(o['mine'] for o in out if o['expect'] == 'any'))
print('ref dBFS bars 72 to 78', round(ref, 1))
print('RUNNING 29 (source 66) all sixteenths:', ''.join(rows[66]['cells']), 'beat 1 vals', rows[66]['vals'][:4])
print('RUNNING 44 (source 81) all sixteenths:', ''.join(rows[81]['cells']), 'beat 1, 2 vals', rows[81]['vals'][:8])
for c in range(8):
    t = bar1 + 80 * bar + c * six; print('  81 cell', c, 'level', round(db(t, t + six) - ref, 1), 'rise', round(db(t, t + six) - db(t - six, t), 1))
for c in range(4):
    t = bar1 + 65 * bar + c * six; print('  66 cell', c, 'level', round(db(t, t + six) - ref, 1), 'rise', round(db(t, t + six) - db(t - six, t), 1))
