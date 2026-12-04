import json, sys, glob, hashlib, os, subprocess
import numpy as np, soundfile as sf
N, FIRSTN = sys.argv[1], sys.argv[2]; SPF = 800
c = lambda n: format(n, ',')
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
note = 'NOTE_%s.md' % N; base = open(note).read(); assert '## The one-field step 1' not in base
first = open('NOTE_%s.md' % FIRSTN).read(); tail = first[first.index('## The one-field step 1'):]
R = json.load(open('RIDER-CHECK_%s.json' % N)); G = json.load(open('REGIONS_%s.json' % N)); J = json.load(open('one-%s.json' % N)); J0 = json.load(open('one-%s.json' % FIRSTN))
G = G['against']; gk = FIRSTN; ge = 'a4eee659-wait'
big = lambda d, ks: max(d[k]['largestDifferenceOfFullScale'] for k in d if any(k.startswith(x) for x in ks))
f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % N)[0]; f0 = glob.glob('ONE-SOUND-FILE_%s_*.flac' % FIRSTN)[0]
y, _ = sf.read(f, start=3180 * SPF, frames=(6321 - 3180) * SPF, dtype='float64'); y0, _ = sf.read(f0, start=3180 * SPF, frames=(6321 - 3180) * SPF, dtype='float64')
d = np.abs(y / 10 ** (J['gainDb'] / 20) - y0 / 10 ** (J0['gainDb'] / 20)).max(axis=1); k = np.nonzero(d > 0.002)[0]; pf, pl = round(3180 + k[0] / SPF, 2), round(3180 + k[-1] / SPF, 2)
rest = float(np.concatenate([d[:k[0]], d[k[-1] + 1:]]).max())
a = tail.index('This file is laid from the list that counts'); b = tail.index('Three events of the one-field scene')
p1 = ('This file is laid from the list that counts (md5 faa5bc0f1a652737a88d7ae1b8fb4e35; the Builder\'s 12:27 AM MT word as STATED by wiring: the film is drawn with overlay 8c0d9379, both keys) with the one rider named at the top and set out in the last section. Against the rehearsal file of the evening (a4eee659-wait, sha256 22214c4b3501d54dcb14811d18508e05b3160b9a541e0b5e0bd24d815ca0756a) it differs in step 1 (frames 1056 to 3179) and in the pinball unit (3180 to 6320) only: in marketing, the boss scene and the decision the two agree to %s of full scale once each is taken back by its master gain as printed to two places (REGIONS file). Against THURSDAY\'S FIRST LAY (sha256 %s) it differs in the pinball unit only, from frame %s to frame %s; everywhere else in that unit the two agree to %s, and in marketing, step 1, the boss scene and the decision to %s. The step 1 figures below are those of the first lay, measured again on this file.\n\n' % (big(G[ge], ('marketing', 'boss', 'decision')), sha(f0), pf, pl, round(rest, 5), big(G[gk], ('marketing', 'step1', 'boss', 'decision'))))
tail = tail[:a] + p1 + tail[b:]
old = '| master gain, dB | 3.53 | 3.53 |'; assert tail.count(old) == 1; tail = tail.replace(old, '| master gain, dB | 3.53 | %s |' % J['gainDb'])
old = 'The narrator lines lie on the same frames.'; assert tail.count(old) == 1; tail = tail.replace(old, 'Line 5 lies 28 frames earlier than in the list, by the Lead\'s rider (last section); the other narrator lines lie on the list\'s frames.')
V = R['voice']; I = R['indexOfTheTake']; LV = R['levelsBeforeTheMaster']; F0 = R['firstLayForComparison']; W = R['whereAllButTheVoiceDiffers']; CU = R['cuesLaidUnderTheLine']
gap = round(V['firstFrame'] - V['line3LastSampleWithAnySoundFrame'], 1); gap0 = gap + 28
duck = [json.load(open(x)) for x in sorted(glob.glob('RIDER-DUCK-LAYER_*.json'))]
now = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
o = []
o.append('\n## The riders of the LAST MIX (the Lead, 3:14 AM and 3:24 AM MT; review film of Thursday only)\n')
o.append('Written %s. The site, the config and every committed sound setting are as they were; nothing is committed, nothing is pushed. The riders live in this lay alone.\n' % now)
o.append('### Line 5 starts on film frame 3194, 28 frames earlier than the list (MEASURED)\n')
o.append('- The take line.pinball.seal.0 (4.047 s, OLDER words) is laid with its first sample on frame 3194 = sample %s. Its first sample with any sound is %s = frame %s; its first sample over -60 dBFS is on frame %s.' % (c(3194 * SPF), c(V['firstSampleWithAnySound']), V['firstFrame'], V['firstOver60dBUnderFullScaleFrame']))
o.append('- Its last sample with any sound is %s = frame %s (the take ends on %s). From frame 3438, the first frame of the reveal, to the end of the unit: %d samples of the voice with any sound.' % (c(V['lastSampleWithAnySound']), V['lastFrame'], V['takeEndFrame'], V['samplesWithAnySoundFromFrame3438On']))
o.append('- By the index of the take its four parts start on frames %s (they were %s) and its hold ends on %s (was %s). The assembler holds line 5 as ONE phrase: 3195 to 3436 on the screen (STATED by the assembler, 3:15 AM MT).' % (', '.join(str(x) for x in I['startsAsFilmFrames']), ', '.join(str(x) for x in I['was']['startsAsFilmFrames']), I['holdEndFrame'], I['was']['holdEndFrame']))
o.append('- The pause after line 3: line 3\'s last sample is on frame %s, so %s frames (%.2f s) lie between the two lines; in the first lay %s frames (%.2f s).' % (V['line3LastSampleWithAnySoundFrame'], gap, gap / 60, gap0, gap0 / 60))
o.append('- No cue moved. Under the line now: %s. Each lies on its list frame.' % ', '.join('%s %s' % (x[0], x[1]) for x in CU['now']))
o.append('- Before the master the voice stands %s dB over all the rest across the line (first lay %s) and %s dB in its weakest 400 ms, from frame %s (first lay %s from %s; the first lay\'s figures are from the file less its master gain and are not exact at the peaks the master holds).' % (LV['voiceOverRestDb'], F0['voiceOverRestDb'], LV['worst400msVoiceOverRestDb'], LV['worst400msFromFrame'], F0['worst400msVoiceOverRestDb'], F0['worst400msFromFrame']))
o.append('- The mixer\'s own lowering of the effects under a line (8 dB, 0.08 s in, 0.3 s out) moved with the line: it now ends on frame %s, so its way back up lies over the first %s frames of the reveal. No voice lies there. All but the voice differs from the first lay from frame %s to %s.' % (W['loweringEndsByTheMixersValuesFrame'], round(W['loweringEndsByTheMixersValuesFrame'] - 3438, 1), W['firstFrame'], W['lastFrame']))
o.append('- Master: this file %s dB, %s LUFS, true peak %s; the first lay %s dB, %s LUFS, true peak %s.\n' % (J['gainDb'], J['lufs'], J['truePeakDb'], J0['gainDb'], J0['lufs'], J0['truePeakDb']))
o.append('### Line 2 stays where it lies (MEASURED)\n')
o.append('- Line 2 is heard from frame 1238.3 to 1504.4, over the turrets\' rise. Its tail lies over 7 of the 25 key presses (frames 1259, 1278, 1314, 1360, 1380, 1436, 1461) and 4 shots start under it (1349, 1390, 1462, 1498).')
o.append('- Before the master the voice stands 12.2 dB over all the rest across the line and 1.6 dB in its weakest 400 ms, from frame 1388.7. This is for Brandon to hear; how it sounds is UNKNOWN.\n')
o.append('### The quiet stretches (MEASURED)\n')
o.append('- The file is digital silence from frame 468.1 to 996.0 (8.8 s; the careers page after line 1, quiet by the mixer\'s rule, not changed) and from 13817.3 to the end, 13924 (1.78 s after line 9). Both are named to Brandon, not mended.\n')
o.append('### Listening, and the lowering (STATED and MEASURED)\n')
o.append('- The platform listening tool was asked 5 times on spans of this lay (10:19Z to 10:21Z), a sixth row was written and the run stopped in the same second, and a seventh, a control on the stand-in shout take alone with no hint of its content, answered only that no sound reached it. Two of the five answers said the same of themselves. By the Lead\'s word NONE of the answers counts as heard, and listening stopped for the night. Seven rows stand in LISTENING-LEDGER.md, each written before its ask: platform listening tool, Computer credits UNKNOWN. No ElevenLabs call was made. The ledger of generated sound stays 4,214 (STATED).')
o.append('- No extra lowering is laid under any line. That choice rests on the measured levels alone; no ear, human or other, has judged this file.')
for x in duck: o.append('- Built and NOT laid, held off as a value: %s (everything but the voice %s dB lower under the line that starts on frame %s; %s bytes, sha256 %s).' % (os.path.basename(x['file']), x['extraDuckDb'], x['line']['firstFrame'], c(x['bytes']), x['sha256']))
o.append('- MEASURED on the first lay for line 2: with 3, 4, 6 or 8 dB more the weakest 400 ms would stand 4.6, 5.6, 7.6 or 9.6 dB over the rest.\n')
out = base.rstrip('\n') + '\n\n' + tail.rstrip('\n') + '\n' + '\n'.join(o)
assert '\u2014' not in out and '\u2013' not in out
open(note, 'w').write(out); print(len(out.encode()), 'bytes', note); print('exclamation points:', out.count('!'))
