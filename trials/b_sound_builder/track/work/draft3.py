import sys, json, hashlib, math, subprocess
import numpy as np, soundfile as sf

SHOUT = sys.argv[1]
assert SHOUT in ('S', 'R')
WAY = 'A'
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
    'line7FirstSentencesS': 5.2,
    'line7GapS': 0.30,
    'line7TheirS': 0.50,
    'line7PauseBeforeStudentS': 0.15,
    'screamStandInS': 6.0,
    'shoutWay': SHOUT,
    'shoutMarksStandIn': {'firstWordS': 0.10, 'tenS': 0.66, 'lastScreamS': 1.85, 'endS': 4.015},
    'silenceBeforeShoutBeats': 1,
    'ringDuckDb': 0.0,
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


v1, v1a, v1b = voice('line.boss.unfold.1')
v1, v1a, v1b, pausesCut = tighten(v1, v1a, v1b)
w = int(0.02 * SR)
q = np.array([np.max(np.abs(v1[i:i + w])) == 0 for i in range(0, len(v1), w)])
gaps = []
i = 0
while i < len(q):
    j = i
    while j < len(q) and q[j] == q[i]:
        j += 1
    if q[i] and (j - i) * w / SR >= 0.15:
        gaps.append((i * w / SR, j * w / SR))
    i = j
assert len(gaps) == 2, gaps
v1 = v1[:int(gaps[1][0] * SR)].copy()
n = int(0.01 * SR)
v1[-n:] *= np.linspace(1, 0, n)
heldS = len(v1) / SR
P = FIG['line7FirstSentencesS'] + FIG['line7GapS'] + heldS + FIG['line7TheirS'] + FIG['line7PauseBeforeStudentS']
FIG['line7MarksStandIn'] = {'firstWordS': 0.0, 'studentS': round(P, 4), 'endS': round(P + FIG['screamStandInS'], 4)}
breathBeats = math.ceil((FIG['line7LeadS'] + P) / BEAT - 1e-6)
extra = (breathBeats - 8) * BEAT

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
    beats = max(0, breathBeats - 8)
    head[-XF:] *= (1 - ramp)
    add(head, 'bar40')
    add(np.zeros((int(round(beats * BEAT * SR)) + 0, 2)), 'breathSilence')
    bodySrc = pos(70) - GAP
    body = y[bodySrc:pos(81, 3) + SR // 4].copy()
    n = int(FIG['rampUpMs'] / 1000 * SR)
    body[:n] *= np.linspace(0, 1, n)[:, None]
    add(body, 'bar70')
    breath = {'way': 'A', 'silenceBeats': beats, 'silenceS': round(beats * BEAT, 4)}

M = FIG['shoutMarksStandIn']


def shoutPlan(way):
    inSilence = (M['endS'] if way == 'S' else M['lastScreamS']) - M['firstWordS']
    beats = math.ceil(inSilence / BEAT - 1e-6)
    addB = max(0, beats + FIG['silenceBeforeShoutBeats'] - 2)
    blast = (2 + addB) * BEAT
    first = blast - inSilence
    return {'way': way, 'blastFallsOn': 'the end mark' if way == 'S' else 'the mark at the start of the last scream', 'inSilenceS': round(inSilence, 4), 'beatsRoundedUp': beats, 'silenceBeatsAddedAt81_3': addB, 'addedS': round(addB * BEAT, 4),
            'after81_3': {'firstWord': round(first, 4), 'ten': round(first + M['tenS'] - M['firstWordS'], 4), 'lastScream': round(first + M['lastScreamS'] - M['firstWordS'], 4), 'end': round(first + M['endS'] - M['firstWordS'], 4), 'blast82_1': round(blast, 4)},
            'ringsOverTheBlastS': 0.0 if way == 'S' else round(M['endS'] - M['lastScreamS'], 4)}


plans = {k: shoutPlan(k) for k in ('S', 'R')}
addBeats = plans[SHOUT]['silenceBeatsAddedAt81_3']
shoutBeats = plans[SHOUT]['beatsRoundedUp']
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

studentAt = t['72.1 power up']
firstWord = studentAt - P
heldAt = firstWord + FIG['line7FirstSentencesS'] + FIG['line7GapS']
line7End = heldAt + heldS + FIG['line7TheirS']
lead = firstWord - t['breath starts']
screamEnd = studentAt + FIG['screamStandInS']
down = math.ceil((screamEnd - studentAt) / BAR - 1e-6)
screamBack = out70(72 + down)
pl = plans[SHOUT]['after81_3']
sh = {k: round(t['81.3 silence'] + v, 4) for k, v in pl.items()}
assert abs(sh['blast82_1'] - t['82.1 blast']) < 0.001, (sh, t['82.1 blast'])
b1Start = FIG['b1StartS']
b1End = b1Start + FIG['b1StandInS']

D = FIG['narratorDuckDb']
S = FIG['screamDuckDb']
bp = [(0.0, -60.0), (0.6, D), (b1End, D), (t['42.1'], 0.0)]
bp += [(t['breath starts'], 0.0), (t['bars 70 to 71 enter'], D)]
bp += [(line7End, D), (t['72.1 power up'], S), (screamEnd, S), (screamBack, 0.0), (t['81.3 silence'], 0.0)]
R = FIG['ringDuckDb']
bp += [(t['82.1 blast'], R), (sh['end'], R), (sh['end'] + FIG['rampUpMs'] / 1000, 0.0)] if SHOUT == 'R' and R != 0 else []
bp += [(N / SR, 0.0)]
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


lay(v1, v1a, heldAt)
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
    'shout': {'switch': "figures.shoutWay, 'S' or 'R'; this file is way " + SHOUT, 'marksAreStandIns': 'from the held draft shout (old words, five years): first word 0.10 s, second phrase 0.66 s for TEN, its peak 1.85 s for the start of the last scream, its end 4.015 s. For timing only; the real take is marked at the start of TEN, the start of the last scream and the end', 'laid': 'silent', 'sceneTimes': sh, 'frames60': {k: int(v * 60 + 1e-6) for k, v in sh.items()}, 'bothWaysAfter81_3': plans},
    'line7': {'oneTake': 'the plain part, then the screamed STUDENT LOANS and the scream after it; the mark at the start of STUDENT falls on 72.1', 'standIns': 'for timing only, no final: silence of an estimated %.1f s for the first two sentences with the sigh; then the held long take line.boss.unfold.1 (its two pauses cut to 0.2 s) up to its second pause, the words But then they remember, %.3f s; then silence of an estimated %.2f s for their; the scream silent' % (FIG['line7FirstSentencesS'], heldS, FIG['line7TheirS']), 'pausesCutS': pausesCut, 'breathBeats': breathBeats, 'firstWord': round(firstWord, 4), 'heldWordsAt': round(heldAt, 4), 'plainEnds': round(line7End, 4), 'studentOn72_1': round(studentAt, 4), 'leadAfterTheFallS': round(lead, 4)},
    'scream': {'standInS': FIG['screamStandInS'], 'aGuess': 'nothing measured stands under it', 'starts': round(t['72.1 power up'], 4), 'ends': round(screamEnd, 4), 'musicBackOn': round(screamBack, 4), 'laid': 'silent, no take is held'},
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
a = heldAt
while a < line7End + 0.5:
    print('  %.2f voice %6.1f music %6.1f' % (a, lev(vox, a, a + 0.5), lev(mus, a, a + 0.5)))
    a += 0.5
print('levels of the music alone, dB RMS, each half second from 0:', ' '.join('%.1f' % lev(mus, k / 2, k / 2 + 0.5) for k in range(10)))
print('breath, music alone, each second:', ' '.join('%.1f' % lev(mus, t['breath starts'] + k, t['breath starts'] + k + 1) for k in range(int(t['71.4 pickup'] - t['breath starts']))))
for k, v in t.items():
    print('  %-22s %9.4f s  frame %5d' % (k, v, int(v * 60 + 1e-6)))
