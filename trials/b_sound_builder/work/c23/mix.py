import json, os, re, subprocess, hashlib, collections
import numpy as np, soundfile as sf

V = json.load(open('mix-values.json'))
W = json.load(open('../c21/working-track.json'))
SR = W['sampleRate']; FPS = 60; SPF = SR // FPS
BEAT = 0.476249; B = BEAT * FPS
F0 = W['firstFilmFrame']
trk, sr = sf.read('../c21/' + W['file']); assert sr == SR
N = len(trk)
def at(f): return int(round((f - F0) * SPF))
def db(x): return float(20 * np.log10(max(np.sqrt(np.mean(np.square(x))), 1e-9)))
f42 = W['values']['frame42_1']; off = f42 - V['fightFrameOf42_1']
marks = {}
for p in W['pieces']: marks.update(p['marks'])
fFire = marks['FIRE (82.1), the layer ends']; fBreak = marks['the break enters (track 40.1)']

# the voice: line 7, the plain part, laid from its end
S = [r for r in json.load(open('../c14/STAND-INS.json'))['rows'] if r['line'] == '7'][0]
plain = S['marks']['student']; laidAt = S['take']['laidAt']
fScream = V['powerUpFirstFrame']
fPlain = fScream - plain * FPS
fHeard = V['line7HeardFirstFrame'] if V.get('line7HeardFirstFrame') is not None else fPlain + laidAt * FPS
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', V['line7HeldFile'], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
assert raw.returncode == 0
take = np.frombuffer(raw.stdout, dtype=np.float32).astype(np.float64)
w = int(0.010 * SR); env = np.sqrt(np.convolve(take ** 2, np.ones(w) / w, mode='same')); on = env > env.max() * 10 ** (-30 / 20)
runs = []; i = 0
while i < len(on):
    if on[i]:
        j = i
        while j < len(on) and on[j]: j += 1
        runs.append([i, j]); i = j
    else: i += 1
groups = []
for a, b in runs:
    if groups and a - groups[-1][1] < 0.3 * SR: groups[-1][1] = b
    else: groups.append([a, b])
groups = [g for g in groups if g[1] - g[0] > 0.05 * SR]
assert len(groups) == 3, groups
m = int(0.020 * SR); fd = int(0.005 * SR); parts = []
for a, b in groups[:2]:
    seg = take[max(0, a - m):b + m].copy(); seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd); parts.append(seg)
voice = np.concatenate([parts[0], np.zeros(int(V['line7GapSeconds'] * SR)), parts[1]])
vo = np.zeros((N, 2)); iv = at(fHeard); vo[iv:iv + len(voice)] += voice[:, None]

# the track under the voice
envT = np.ones(N); lo = 10 ** (-V['trackUnderNarratorDb'] / 20); up = int(V['upMs'] * SR / 1000); dn = int(V['downMs'] * SR / 1000)
a, b, c = at(fPlain), at(fScream), at(f42)
l2 = 10 ** (-V['trackUnderScreamDb'] / 20) if V['roomUnderTheScream'] else 1.0
envT[a - dn:a] = np.linspace(1, lo, dn); envT[a:b] = lo
envT[b:c - up] = l2; envT[c - up:c] = np.linspace(l2, 1, up)
tr = trk * envT[:, None]

# the sounds of the fight
E = json.load(open('../c16/FIGHT-EVENTS-for-sound.json')); FS = json.load(open('../c16/FIGHT-SOUNDS.json'))
rowFrame = {r['row']: r['frame'] for r in E['rows']}
LV = V['levelsDb']; KEPT = V['keptDir']; g0 = float(np.cos(np.pi / 4))
cache = {}; counts = collections.Counter(); fx = np.zeros((N, 2)); placed = []
def kept(cue, n):
    ids = [cue] if os.path.exists(f'{KEPT}/{cue}.wav') else [f'{cue}.{k}' for k in (1, 2, 3) if os.path.exists(f'{KEPT}/{cue}.{k}.wav')]
    assert ids, cue
    i = ids[n % len(ids)]
    if i not in cache:
        y, s = sf.read(f'{KEPT}/{i}.wav'); assert s == SR and y.ndim == 1
        cache[i] = y
    return i, cache[i]
for L in FS['lay']:
    base = [r for r in FS['rows'] if r['row'] == L['row']][0]
    plus = L['beat'] - base['beat']
    frame = rowFrame[L['row']] + off + plus * B
    i, y = kept(L['cue'], counts[L['cue']]); counts[L['cue']] += 1
    s = at(frame); n = min(len(y), N - s); g = 10 ** (LV[L['level']] / 20) * g0
    fx[s:s + n] += (y[:n] * g)[:, None]
    win = int(0.15 * SR); tw = tr[s:s + win].mean(axis=1); fw = y[:win] * g
    placed.append(dict(row=L['row'], cue=L['cue'], file=i + '.wav', level=L['level'], gainDb=LV[L['level']], filmFrame=round(frame, 2), fightFrame=round(frame - off, 2), sample=s, seconds=round(n / SR, 3), cents=0, overTrackDb=round(db(fw) - db(tw), 1), cutByTheEnd=n < len(y)))

mix = tr + fx + vo
pk = float(np.abs(mix).max()); lim = 10 ** (V['peakBoundDb'] / 20); gain = min(1.0, lim / pk)
out = mix * gain
FIN = W['values'].get('finish')
name = ('WORKING-MIX_fight_Z2c_from-film-frame-%d_music-cut-and-return' % F0) if FIN else ('WORKING-MIX_fight_Z2c_from-film-frame-%d_to-FIRE' % F0)
sf.write(name + '.wav', out, SR, subtype='PCM_24')
sf.write('STEM_fight-sounds-only.wav', fx * gain, SR, subtype='PCM_24')
sf.write('STEM_voice-only.wav', vo * gain, SR, subtype='PCM_24')
sf.write('STEM_track-only.wav', tr * gain, SR, subtype='PCM_24')
def lufs(f):
    e = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', name + '.wav', '-codec:a', 'libmp3lame', '-b:a', '160k', name + '.mp3'])
def sha(f): return hashlib.sha256(open(f, 'rb').read()).hexdigest()
ft = [x['sample'] / SR for x in placed if x['cue'] == 'cannon-fire']
gaps = np.diff(sorted(ft))
a42, aJ = at(f42), at(marks['JOIN (film 69.1, track 76.1)'] + 4 * B)
by = collections.defaultdict(list)
for x in placed: by[x['level']].append(x['overTrackDb'])
chk = {
 'sounds laid, rows with a sound': [len(placed), len({x['row'] for x in placed})],
 'by kept sound': dict(collections.Counter(x['cue'] for x in placed)),
 'by file': dict(collections.Counter(x['file'] for x in placed)),
 'pitch offsets used': sorted({x['cents'] for x in placed}),
 'first and last sound, film frames': [placed[0]['filmFrame'], max(x['filmFrame'] for x in placed)],
 'any sound cut by the end of the mix': [x['row'] for x in placed if x['cutByTheEnd']],
 'cannon-fire: times, smallest gap in s, most in any one second': [len(ft), round(float(gaps.min()), 3), int(max(sum(1 for u in ft if t0 <= u < t0 + 1) for t0 in ft))],
 'a sound against the track in its own first 150 ms, dB over (+) or under (-): by level, lowest / middle / highest': {k: [min(v), float(np.median(v)), max(v)] for k, v in by.items()},
 'sounds more than 6 dB under the track there': [(x['row'], x['cue'], x['overTrackDb']) for x in placed if x['overTrackDb'] < -6],
 'the mix is the sum of its three layers: largest difference': float(np.abs(out - (tr + fx + vo) * gain).max()),
 'peak before the bound, bound, gain applied to all (dB)': [round(pk, 3), round(lim, 3), round(20 * np.log10(gain), 2)],
 'level of the fight, film 42.1 to the Breath: track layer / sounds layer / both (dBFS)': [round(db(tr[a42:aJ].mean(axis=1)), 1), round(db(fx[a42:aJ].mean(axis=1)), 1), round(db(mix[a42:aJ].mean(axis=1)), 1)],
 'the break under the power-up: level as laid / as recorded at fight level (dBFS)': [round(db(tr[at(fBreak):at(f42) - up].mean(axis=1)), 1), round(db(trk[at(fBreak):at(f42) - up].mean(axis=1)), 1)],
 'line 7: plain part starts / the heard words start / end / the power-up starts, where the scream would start (film frames)': [round(fPlain, 2), round(fHeard, 2), round(fHeard + len(voice) / SPF, 2), round(fScream, 2)],
 'the heard words: seconds, level dBFS, the three word groups found in the held file (s)': [round(len(voice) / SR, 3), round(db(voice), 1), [[round(a / SR, 3), round(b / SR, 3)] for a, b in groups]],
 'the track under the heard words: largest sample (the break has / has not entered)': [float(np.abs(tr[iv:iv + len(voice)]).max()), round(fBreak, 2)],
 'the track from the start of the plain part to the break: largest sample of the stop under it, frames of the stop that lie under the plain part': [float(np.abs(tr[a:at(fBreak) - 1]).max()), round(marks['silence from'] - fPlain, 2)],
 'loudness of the mix, LUFS': lufs(name + '.wav'),
}
R = dict(file=name + '.wav', firstFilmFrame=F0, lastFilmFrame=round(F0 + N / SPF, 2), seconds=round(N / SR, 3), samples=N, bytes=os.path.getsize(name + '.wav'), sha256=sha(name + '.wav'),
         mp3=dict(file=name + '.mp3', ffmpeg=p.returncode, bytes=os.path.getsize(name + '.mp3'), sha256=sha(name + '.mp3')),
         stem=dict(file='STEM_fight-sounds-only.wav', bytes=os.path.getsize('STEM_fight-sounds-only.wav'), sha256=sha('STEM_fight-sounds-only.wav')),
         values=V, trackLayer=dict(file=W['file'], sha256=W['sha256'], marks=marks), offsetAddedToFightFrames=off, checks=chk, placed=placed)
json.dump(R, open('working-mix.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in R.items() if k not in ('placed', 'values', 'trackLayer')}, indent=1))
