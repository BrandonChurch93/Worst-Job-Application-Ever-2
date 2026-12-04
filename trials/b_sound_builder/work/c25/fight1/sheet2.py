import json, os, hashlib
d = json.load(open('lay.json')); b = json.load(open('lay-base.json'))
f = lambda n: (os.path.getsize(n), hashlib.sha256(open(n, 'rb').read()).hexdigest())
P = 'FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_'; Bn = 'FIGHT-PASS-1_BASE_from-5.1_no-bar-45_'
names = [Bn + 'TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav', Bn + 'TRACK-ALONE_48k_UNHEARD.wav', Bn + 'OUR-SOUNDS-ALONE_48k_UNHEARD.wav', Bn + 'TRACK-AND-OUR-SOUNDS_UNHEARD.mp3',
         P + 'TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav', P + 'TRACK-ALONE_48k_UNHEARD.wav', P + 'OUR-SOUNDS-ALONE_48k_UNHEARD.wav', P + 'TRACK-AND-OUR-SOUNDS_UNHEARD.mp3', 'sound-table.json']
dd = [r['sound_first_0.1s_dBFS'] - r['track_same_0.1s_dBFS'] for r in d['table']]; dd2 = sorted(dd)
o = ['# Fight, first pass: the sound in two layings, BASE and WITH-DIRECTORS-PICKS\n',
 'From the sound builder (/root/b_sound_builder), December 4, 2026, clock read 08:51Z (1:51 AM MT). Labels: MEASURED, STATED, UNKNOWN.\n',
 'UNHEARD: no person has heard any of these files, and I cannot hear. Times and levels are MEASURED on the files. How any of it sounds, and whether a sound of ours can be made out under the track, is UNKNOWN. No paid call was made. No voice is laid. No sound file goes into git (order 679 point 10).\n',
 '## The two layings\n',
 '| | BASE | WITH-DIRECTORS-PICKS |\n|---|---|---|',
 '| Starts | on running 5.1, the page break: sample 0 is scene frame 0 | at second 0 of the 55-bar cut, running 1.1 at 0.255 s; running 5.1 at 7.875 s (sample 378,000) |',
 '| Bars 1 to 4 | not in it | in it (his track alone, no sound of ours) |',
 '| Running bar 45 (the bar of silence) | not in it: bar line 46 follows bar line 45 | in it |',
 '| Length | %s samples, %.4f s (5,771.5 frames) | %s samples, %.4f s |' % (format(b['samples'], ','), b['seconds'], format(d['samples'], ','), d['seconds']),
 '| To lay it under a film that starts on scene frame F | start the sound at F / 60 s | start the sound at 7.875 + F / 60 s |',
 '| Scene frames | as the clock gives them with bar 45 dropped | as the clock gives them with nothing dropped |', '',
 'Both are the same 117 rows, the same kept sounds and the same levels; both are 48 kHz, two channels, 16 bit, turned down by the same %.2f dB. In each set, track alone plus our sounds alone gives the third file. The files named WITH-DIRECTORS-PICKS are byte for byte the files I sent to wiring at 1:43 AM MT under the names without that word (same sha256).\n' % -d['trim_dB on all three files'],
 'One line lays either under a silent film (MEASURED on a test film: the sound lay 0 samples off the wanted place):\n',
 '`ffmpeg -i span.mp4 -ss SECONDS -i SOUND.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4` with SECONDS as in the table above.\n',
 '## The files\n', '| File | Bytes | sha256 |\n|---|---|---|']
for n in names:
    by, h = f(n); o.append('| %s | %s | %s |' % (n, format(by, ','), h))
log = open('check-base.log').read().split('\n')
o += ['', '## How BASE was made, and the proof\n',
 '- The track: his 54-bar cut, which is the 55-bar cut (sha256 6f67e84c...) without its 84,010 added samples of silence (MEASURED earlier: the 55-bar file is that 54-bar file with the silence set in, sample for sample), resampled from 44.1 to 48 kHz, begun at sample 378,000. Cut by whole bars, not stretched.',
 '- Our sounds: each row laid anew at its place from the map, less the lead of 7.875 s and, from 46.1 on, less the bar (1.904989 s).',
 '- MEASURED, BASE against the other laying: from 5.1 to one second before the place of the dropped bar the two differ by at most 0.0003 of full scale (one step of 16 bit); two seconds after it and five seconds before the end BASE lies 0 samples off the reckoned place.',
 '- MEASURED at the join: the 10 ms windows on both sides read -95 dBFS and under, and the largest step from one sample to the next across it is 0.0000: the join lies in his own silence.',
 '- MEASURED: rows moved earlier by 7.875 s (before the bar) or 9.780 s (after it), no other value; the first row, 5.1, lies at 0.000 s; 46.1 lies at %.3f s (frame %.1f).' % (next(y['seconds_of_cut'] for y in b['table'] if y['at'] == '46.1'), 60 * next(y['seconds_of_cut'] for y in b['table'] if y['at'] == '46.1')),
 '- Peak of BASE as written: %.2f dBFS.\n' % b['peak_dBFS of the sum as written'],
 '## What is laid (both layings)\n',
 '- %d rows, one kept sound each, on rows whose "Heard" line names a sound and on 25.3, 38.3, 39.3, 40.4. Nothing in bars 1 to 4, 20, 33, and from 44.3 to 46.1 (MEASURED by the script: faults %d in each laying).' % (d['rows'], len(d['faults']) + len(b['faults'])),
 '- Row names come from the cue sheet JSON of 1:42 AM MT (md5 e46ee0a9...), times from the map JSON (bar starts and the beat of 0.476249 s). Three rows lie a sixteenth off a named row, as the pages say: the knee\'s plate one sixteenth after 29.1+, and the four ribs on the four sixteenths of 32.4.',
 '- Our sound against the track in the first 0.1 s of each row: from %.1f dB under to %.1f dB over, the middle row %.1f dB under. %d rows lie more than 15 dB under it; whether those can be made out is UNKNOWN.' % (-dd2[0], dd2[-1], -dd2[len(dd2) // 2], sum(1 for v in dd if v < -15)),
 '- Weak, by my own reading of the kept sheets: the roar on 8.1 is a kept shop vacuum, 1.4 s; the three beams of bar 37 are the first 0.45 s of one kept cannon blast; the pane on 16.2+ is a kept crack and its remains on 27.3+ a kept plastic shell cracking open, neither is glass breaking; 46.1 is the one kept beam, 3.8 s: it ends about running 48.1 and nothing of ours holds the beam from there to 54.1; the button on 55.1 to 55.3 is one kept button press at three levels.',
 '- 29.4 is laid on 29.4 as the sheet says; the low hit of the track lies one sixteenth before it (the director holds this for the polish).',
 '- The stop of four frames on 40.3 is a stop of the picture; the track runs on (STATED by the brief: it lives in the clock).\n',
 '## The table\n', 'Level = the first 0.1 s of our sound and of the track at the same place, dBFS, before the trim.\n',
 '| At | Sixteenths after | Second in BASE | Second in WITH-DIRECTORS-PICKS | Kept sound | Gain dB | Ours | Track | What |\n|---|---|---|---|---|---|---|---|---|']
for r, q in zip(d['table'], b['table']):
    assert r['at'] == q['at']
    o.append('| %s | %d | %.3f | %.3f | %s | %g | %.1f | %.1f | %s |' % (r['at'], r['sixteenths_after'], q['seconds_of_cut'], r['seconds_of_cut'], r['sound'], r['gain_db'], r['sound_first_0.1s_dBFS'], r['track_same_0.1s_dBFS'], r['what']))
open('FIGHT-PASS-1_sound-sheet_BASE-and-PICKS.md', 'w').write('\n'.join(o) + '\n')
for n in names + ['FIGHT-PASS-1_sound-sheet_BASE-and-PICKS.md']: print(n, *f(n))
