import sys, json, hashlib, math, subprocess
import numpy as np, soundfile as sf

WAY = sys.argv[1]
OUT = sys.argv[2]
SR = 48000
BAR1 = 0.255024
BAR = 1.904995
BEAT = BAR / 4
XF = 960
GAP = 480
PACK = '/home/user/workspace/wjae-ov/public/audio/'

FIG = {
    'trackDb': -5.0,
    'narratorDuckDb': -12.0,
    'screamDuckDb': -6.0,
    'rampDownMs': 150,
    'rampUpMs': 400,
    'b1StartS': 0.30,
    'b1StandInS': 3.0,
    'line7LeadS': 0.30,
    'line7GapS': 0.30,
    'line7TailS': 0.60,
    'screamStandInS': 3.0,
    'shoutStandInS': 4.015,
    'silenceBeforeShoutBeats': 1,
}

y, sr = sf.read('/home/user/workspace/wja-scratch/music/work/track48.wav', dtype='float64')
assert sr == SR


def pos(bar, beat=1.0):
    return int(round((BAR1 + (bar - 1) * BAR + (beat - 1) * BEAT) * SR))


def voice(name):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', PACK + name + '.mp3', '-f', 'f64le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    v = np.frombuffer(p.stdout, dtype='<f8')
    a = np.abs(v)
    idx = np.nonzero(a > 10 ** (-50 / 20))[0]
    return v, idx[0] / SR, idx[-1] / SR


MODE = sys.argv[3] if len(sys.argv) > 3 else 'held'


def tighten(v, a, b, keep=0.2, floor=10 ** (-45 / 20), least=0.5):
    w = int(0.02 * SR)
    v = v[int(a * SR):int(b * SR)]
    quiet = np.array([np.max(np.abs(v[i:i + w])) < floor for i in range(0, len(v), w)])
    out = []
    cut = []
    i = 0
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j] == quiet[i]:
            j += 1
        seg = v[i * w:j * w].copy()
        if quiet[i] and (j - i) * w / SR >= least:
            n = int(keep * SR)
            cut.append(round((j - i) * w / SR - keep, 3))
            seg = np.zeros(n)
        out.append(seg)
        i = j
    r = np.concatenate(out)
    return r, 0.0, len(r) / SR, cut


v0, v0a, v0b = voice('line.boss.unfold.0')
v1, v1a, v1b = voice('line.boss.unfold.1')
pausesCut = None
if MODE == 'est':
    FIG['line7FirstSentencesS'] = 4.4
    v0 = np.zeros(int(FIG['line7FirstSentencesS'] * SR))
    v0a, v0b = 0.0, FIG['line7FirstSentencesS']
    v1, v1a, v1b, pausesCut = tighten(v1, v1a, v1b)
L = (v0b - v0a) + FIG['line7GapS'] + (v1b - v1a)
need = FIG['line7LeadS'] + L + FIG['line7TailS']
PICK = 3 * BEAT + BAR
extra = need - PICK

pieces = []
marks = {}
at = 0


def add(seg, name):
    global at
    pieces.append(seg)
    marks[name] = at
    at += len(seg)


ramp = np.linspace(0, 1, XF, endpoint=False)[:, None]
head = y[pos(40):pos(70) - GAP].copy()
if WAY == 'A':
    beats = math.ceil(extra / BEAT - 1e-6)
    head[-XF:] *= (1 - ramp)
    add(head, 'bar40')
    add(np.zeros((int(round(beats * BEAT * SR)) + 0, 2)), 'breathSilence')
    bodySrc = pos(70) - GAP
    body = y[bodySrc:pos(81, 3) + SR // 4].copy()
    n = int(FIG['rampUpMs'] / 1000 * SR)
    body[:n] *= np.linspace(0, 1, n)[:, None]
    add(body, 'bar70')
    breath = {'way': 'A', 'silenceBeats': beats, 'silenceS': round(beats * BEAT, 4)}
else:
    reps = math.ceil((extra - 0.05) / BAR)
    XL = SR // 4
    up = np.linspace(0, 1, XL, endpoint=False)[:, None]
    barS = pos(71) - pos(70)
    add(y[pos(40):pos(70)].copy(), 'bar40')
    head = pieces[-1]
    mid = np.zeros((reps * barS + XL, 2))
    for k in range(reps):
        seg = y[pos(70):pos(71) + XL].copy()
        if k > 0:
            seg[:XL] *= up
        seg[-XL:] *= (1 - up)
        mid[k * barS:k * barS + barS + XL] += seg
    add(mid[:reps * barS], 'bar70rep')
    bodySrc = pos(70)
    body = y[bodySrc:pos(81, 3) + SR // 4].copy()
    body[:XL] = body[:XL] * up + mid[reps * barS:]
    add(body, 'bar70')
    breath = {'way': 'B', 'bar70Repeats': reps, 'addedS': round(reps * BAR, 4), 'loopCrossfadeMs': 250}

shoutBeats = math.ceil(FIG['shoutStandInS'] / BEAT - 1e-6)
addBeats = shoutBeats + FIG['silenceBeforeShoutBeats'] - 2
add(np.zeros((int(round(addBeats * BEAT * SR)), 2)), 'addedSilence')
tail = y[pos(81, 3) + SR // 4:].copy()
add(tail, 'afterCut')
music = np.concatenate(pieces)
N = len(music)


def out70(bar, beat=1.0):
    return (marks['bar70'] + pos(bar, beat) - bodySrc) / SR


def out82(bar, beat=1.0):
    return (marks['afterCut'] + pos(bar, beat) - (pos(81, 3) + SR // 4)) / SR


def out40(bar, beat=1.0):
    return (pos(bar, beat) - pos(40)) / SR


t = {}
for b in (40, 42, 46, 50, 54, 58, 62, 66, 70):
    t['%d.1' % b] = out40(b)
t['53.3 stop'] = out40(53, 3)
t['breath starts'] = (marks['bar40'] + len(head)) / SR
t['bars 70 to 71 enter'] = marks['bar70'] / SR
t['71.4 pickup'] = out70(71, 4)
t['72.1 power up'] = out70(72)
for b in (74, 76, 78, 79, 80, 81):
    t['%d.1' % b] = out70(b)
t['81.3 silence'] = out70(81, 3)
t['82.1 blast'] = out82(82)
for b in (84, 86, 88, 90):
    t['%d.1' % b] = out82(b)
t['91.3 last hit'] = out82(91, 3)
t['end of file'] = N / SR

line7End = t['71.4 pickup'] - FIG['line7TailS']
s1 = line7End - (v1b - v1a)
s0 = s1 - FIG['line7GapS'] - (v0b - v0a)
lead = s0 - t['breath starts']
screamEnd = t['72.1 power up'] + FIG['screamStandInS']
down = math.ceil((screamEnd - t['72.1 power up']) / BAR - 1e-6)
screamBack = out70(72 + down)
shoutStart = t['82.1 blast'] - FIG['shoutStandInS']
b1Start = FIG['b1StartS']
b1End = b1Start + FIG['b1StandInS']

D = FIG['narratorDuckDb']
S = FIG['screamDuckDb']
bp = [(0.0, -60.0), (0.6, D), (b1End, D), (t['42.1'], 0.0)]
if WAY == 'B':
    bp += [(t['breath starts'] - FIG['rampDownMs'] / 1000, 0.0), (t['breath starts'], D)]
else:
    bp += [(t['breath starts'], 0.0), (t['bars 70 to 71 enter'], D)]
bp += [(line7End, D), (t['72.1 power up'], S), (screamEnd, S), (screamBack, 0.0), (N / SR, 0.0)]
bt = np.array([p[0] for p in bp])
bd = np.array([p[1] for p in bp])
assert np.all(np.diff(bt) >= 0), bp
env = np.interp(np.arange(N) / SR, bt, bd) + FIG['trackDb']
mix = music * (10 ** (env / 20))[:, None]


vox = np.zeros(N)


def lay(v, a, start):
    i = int(round((start - a) * SR))
    j = min(N, i + len(v))
    vox[i:j] += v[:j - i]


lay(v0, v0a, s0)
lay(v1, v1a, s1)
sf.write(OUT.replace('.wav', '-music.wav'), mix, SR, subtype='PCM_24')
sf.write(OUT.replace('.wav', '-voice.wav'), vox, SR, subtype='PCM_24')
mus = mix.mean(1)
mix = mix + vox[:, None]
sf.write(OUT, mix, SR, subtype='PCM_24')
h = hashlib.sha256(open(OUT, 'rb').read()).hexdigest()
peak = float(np.max(np.abs(mix)))
sheet = {
    'what': 'Draft of the boss scene sound: his track cut and laid, with stand-in takes that stand for timing only and are no final. Nothing generated. Scene time 0 is bar 40 beat 1. Frames are the frame a time falls in, at 60.',
    'way': WAY, 'file': OUT.split('/')[-1], 'seconds': round(N / SR, 4), 'samples': N, 'sampleRate': SR, 'sha256': h,
    'samplePeakDb': round(20 * math.log10(peak), 2),
    'figures': FIG, 'breath': breath,
    'shout': {'standInS': FIG['shoutStandInS'], 'beatsRoundedUp': shoutBeats, 'silenceBeatsAddedAt81_3': addBeats, 'addedS': round(addBeats * BEAT, 4), 'starts': round(shoutStart, 4), 'endsOn82_1': round(t['82.1 blast'], 4), 'silenceBeforeFirstWordS': round(shoutStart - t['81.3 silence'], 4), 'laid': 'silent, its length is the held take line.boss.finish.0 (old words)'},
    'line7': {'standIns': ['line.boss.unfold.0 (old words), long form, for timing only', 'line.boss.unfold.1, long form, for timing only'] if MODE == 'held' else ['silence of an estimated length for the first two sentences (no take holds these words)', 'line.boss.unfold.1 with its pauses cut to 0.2 s for this draft only, for timing only; seconds cut: ' + str(pausesCut)], 'spanS': round(L, 4), 'firstStarts': round(s0, 4), 'secondStarts': round(s1, 4), 'ends': round(line7End, 4), 'leadS': round(lead, 4)},
    'scream': {'standInS': FIG['screamStandInS'], 'starts': round(t['72.1 power up'], 4), 'ends': round(screamEnd, 4), 'musicBackOn': round(screamBack, 4), 'laid': 'silent, no take is held'},
    'b1': {'starts': b1Start, 'ends': b1End, 'laid': 'silent, no take is held'},
    'musicLevelBreakpoints': [[round(a, 4), b] for a, b in bp],
    'sceneTimes': {k: round(v, 4) for k, v in t.items()},
    'frames60': {k: int(v * 60 + 1e-6) for k, v in t.items()},
}
json.dump(sheet, open(OUT.replace('.wav', '.json'), 'w'), indent=1)
print('MEASURED way', WAY, N, 'samples', round(N / SR, 4), 's sha256', h[:16], 'sample peak', sheet['samplePeakDb'], 'dB')
print(json.dumps(sheet['breath']), json.dumps(sheet['shout']))
print(json.dumps(sheet['line7']))
def lev(x, a, b):
    return 10 * math.log10(float(np.mean(x[int(a * SR):int(b * SR)] ** 2)) + 1e-12)


print('levels, dB RMS: second sentence, voice and music')
a = s1
while a < line7End + 1.0:
    print('  %.2f voice %6.1f music %6.1f' % (a, lev(vox, a, a + 0.5), lev(mus, a, a + 0.5)))
    a += 0.5
print('levels of the music alone, dB RMS, each half second from 0:', ' '.join('%.1f' % lev(mus, k / 2, k / 2 + 0.5) for k in range(10)))
print('breath, music alone, each second:', ' '.join('%.1f' % lev(mus, t['breath starts'] + k, t['breath starts'] + k + 1) for k in range(int(t['71.4 pickup'] - t['breath starts']))))
for k, v in t.items():
    print('  %-22s %9.4f s  frame %5d' % (k, v, int(v * 60 + 1e-6)))
