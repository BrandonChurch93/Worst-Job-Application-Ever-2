import json
m=json.load(open('../map/map.json')); B=json.load(open('bands.json')); R=json.load(open('room.json'))
bar1=m['grid']['bar1_s']; bar=m['meter']['bar_s']; beat=bar/4
def T(b,bt=1.0): return bar1+(b-1)*bar+(bt-1)*beat
room={b:(a,v) for b,a,v in R['bars']}
rows=B['rows']
secs=[
('intro with stops',1,8,'low band on 3.2 sixteenths a bar; bars 1, 2, 5, 6, 8 sparse; bars 4 and 7 full'),
('riff 1',9,16,'low band enters at 9.1; mid band strongest on beat 3; bar 16 sparse'),
('riff 2',17,24,'mid band on beats 1, 3 and 4; stop from 24.3 (0.73 s)'),
('half time 1',25,32,'mid band strongest on beat 3; 25.1 follows the stop'),
('four on the beat 1',33,39,'mid band onset on every beat; 7 bars; bar 39 a fill'),
('break',40,41,'no low band at all; bar 40 one onset then a held sound; bar 41 quiet, pickup at 41.4'),
('intro figure again',42,45,'42.1 full band; bar 44 dense; bar 45 sparse, pickup at 45.4'),
('riff 2 again',46,53,'as bars 17 to 24; the low band rests on beat 3 of bars 46, 48, 50, 52; stop from 53.3 (0.77 s)'),
('breakdown',54,61,'54.1 the hardest onset after a stop; low band on 3.2 sixteenths a bar; bars 54, 56, 58 without the band over 6 kHz; bar 57 without low band; bar 61 a run of sixteenths then nothing new after beat 3'),
('half time 2',62,69,'62.1 the heaviest first beat before bar 82; mid band strongest on beat 3; 69.4 a run of four sixteenths'),
('held sound',70,71,'no onset in bar 70 at all, no low band; pickup at 71.4'),
('four on the beat 2',72,78,'the loudest section; mid band onset on every beat; 7 bars'),
('hold and silence',79,81,'79.1 one onset, no low band; 80.1 one full hit that dies away; digital silence from 81.3 to 82.1 (0.94 s)'),
('last section',82,91,'82.1 the largest jump of the track; phrases of 2 bars; last hit 91.3, cut off at 173.61 s'),
]
o=[]
P=o.append
P('# Worst Job Application Ever: map of the boss fight track (Change Note 013 item 11)')
P('')
P('Made by the sound helper (b_sound_builder), December 2, 2026, 01:2x UTC (6:2x PM MT December 1). First sheet. Nothing generated, nothing spent, no call to any sound service. The track lies on the sound helper\'s machine only, outside every repo.')
P('')
P('Labels: MEASURED = a script printed it. STATED = taken from a document, a person or the listening model. UNKNOWN = not tested, with what would test it. A model cannot hear: nothing below says how anything sounds, except lines marked STATED by the listening model.')
P('')
P('## 1. The file (MEASURED)')
P('')
P('| | |')
P('|---|---|')
P('| File | Worst-Job-Boss-Audio.mp3, asset 3b521aee-1e44-44ae-bc94-a3838d472792 |')
P('| Size, length | 5,585,664 bytes, 174.552 s, mp3, 48 kHz stereo, 256 kb/s |')
P('| sha256 | eeed4fa8c00e6a4b26129b3a4c520377ce9b9f3afe69c77d99944acb6772d1d4 |')
P('| Anchor | first mono sample over 0.1 of full scale: sample 1016 at 44.1 kHz, sample 1108 at 48 kHz |')
P('| Loudness | STATED by Partner: -12.9 LUFS, true peak -0.5 dBTP, range 3.8 LU |')
P('')
P('## 2. Tempo and grid (MEASURED)')
P('')
P('- Tempo 125.985 BPM, constant from the first bar to the last (skill fit: 2.08 ms RMS, 5.45 ms worst, no drift, on 45 onsets over 6 kHz). My own check with a comb of eighth notes over the whole file peaks at 125.99 BPM; the peak at 126.00 is already lower and 126.89 has none.')
P('- 4 beats to the bar. One beat 0.476249 s (28.57 frames at 60 a second, 14.29 at 30). One bar 1.904995 s. One eighth 0.2381 s (14.29 frames at 60). One sixteenth 0.1191 s (7.14 frames at 60).')
P('- Bar 1 begins at 0.255024 s. One hit before it at 0.017 s. 91 bars end at 173.610 s; the tail is 0.942 s of silence.')
P('- Time of bar N, beat b: 0.255024 + (N - 1) x 1.904995 + (b - 1) x 0.476249 s.')
P('- The bar lines are confirmed three more times by the track itself: the full band comes back out of a stop at 45.97 s (bar line 25 at 45.975), at 101.21 s (bar line 54 at 101.220) and out of digital silence at 154.56 s (bar line 82 at 154.560), each read on a 10 ms scale.')
P('- The grid holds sixteenths: 721 strong onsets were found on the sixteenth grid, 438 on eighths and 283 on the sixteenths between; they sit 9.1 ms RMS about a median of -2.7 ms from the grid (read on a 2.5 ms scale).')
P('')
P('### Gates of the skill, as printed')
P('')
P('| Gate | Result |')
P('|---|---|')
P('| tracker_agreement | FAIL as printed: librosa 125.985, essentia 126.891 BPM, fit 125.9846. Essentia\'s own beats sit 2.4 ms from the grid, and the comb above rules 126.89 out, so I use the fit; the gate stays red in map.json |')
P('| grid_residual_ms | pass (2.08 RMS, 5.45 worst, drift 0.0) |')
P('| hits_detected | pass as printed, but thin: its snare class has a margin of 0.04 dB and its kick class -6.84 dB; it named every section before bar 74 "intro". Its cells are not fit for linting this track. See section 5 |')
P('| bar_count_closes | pass (0.255 + 91 bars + 0.942 = 174.552 s) |')
P('| click_track_by_ear | UNKNOWN: a person listens to click.wav at the start, the middle and the end |')
P('| recording_check | UNKNOWN until a recording is measured |')
P('')
P('## 3. Sections (MEASURED; the names are mine, from the bands, not from hearing)')
P('')
P('Level = mean level of the bars against bars 72 to 78, the loudest section (0 dB = -14.3 dBFS RMS). Voice band = the same in 300 to 3400 Hz, where a voice has to be understood (0 dB = -22.0 dBFS).')
P('')
P('| Bars | From | To | Length | Name | Level | Voice band | What the bands show |')
P('|---|---|---|---|---|---|---|---|')
import math
def mean_db(vals): return 10*math.log10(sum(10**(v/10) for v in vals)/len(vals))
for name,a,b,what in secs:
    la=mean_db([room[k][0] for k in range(a,b+1)]); lv=mean_db([room[k][1] for k in range(a,b+1)])
    P(f'| {a} to {b} | {T(a):.3f} | {T(b+1):.3f} | {(b-a+1)*bar:.2f} s | {name} | {la:+.1f} dB | {lv:+.1f} dB | {what} |')
P('')
P('STATED by the listening model on the whole file (one ask): no singing, no voice and no vocal sample anywhere; distorted guitars, bass and a drum kit; a hard final hit, then feedback. Its section times were rough (it put the silence at 1:59 to 2:05; MEASURED it is at 153.62 to 154.56 s), so I use none of its times.')
P('')
P('## 4. Stops, silences and the big moments (MEASURED)')
P('')
P('| Where | Seconds | What |')
P('|---|---|---|')
P('| 24.3 to 25.1 | 45.24 to 45.97 | stop, 0.73 s at 30 dB under the loud level |')
P('| 45.4 | 85.82 to 85.97 | 0.15 s at 22 dB under, just before 46.1 |')
P('| 53.3 to 54.1 | 100.44 to 101.21 | stop, 0.77 s at 28 dB under; 54.1 then rises 19.0 dB over the beat before it |')
P('| 70.1 to 71.3 | 131.70 to 134.56 | held sound, no onset, no low band, 9 to 11 dB under; NOT silence |')
P('| 79.1 to 80.1 | 148.85 to 150.75 | one onset at 79.1, then 9 to 10 dB under, no low band |')
P('| 80.1 | 150.75 | one full hit, dies away to 12 dB under by 80.3 |')
P('| 81.3 to 82.1 | 153.62 to 154.56 | digital silence, 0.94 s (two beats), 87 dB under |')
P('| 82.1 | 154.560 | the return: +47.5 dB over the beat before it; the skill marks it the strongest event of the track |')
P('| 91.3 | 172.657 | last hit (skill); the sound holds to 173.61 s and is cut there; no fade |')
P('')
P('### First beat of each phrase')
P('')
P('Level of the first beat against bars 72 to 78; the jump over the beat before; the low band (under 110 Hz) in that beat; onset strength in the low, mid and high band at the line (1.0 = the 99.5th percentile of that band).')
P('')
P('| Line | Seconds | First beat | Jump | Low band | Onset low, mid, high |')
P('|---|---|---|---|---|---|')
for b,a,j,lo,v in B['lines']:
    P(f'| {b}.1 | {T(b):.3f} | {a:+.1f} dB | {j:+.1f} dB | {lo:+.1f} dB | {v[0]:.2f}, {v[1]:.2f}, {v[2]:.2f} |')
P('')
P('Reading: of the lines 42, 46, 54 and 62 the heaviest first beat is 62.1 (+2.5 dB, low band +3.4 dB, jump +10.1 dB); the next is 54.1 (+2.2 dB, jump +19.0 dB, the strongest mid onset of the table), because it follows the stop. 46.1 is third, 42.1 fourth. 50.1 and 52.1 are ordinary downbeats (jump under 1 dB, no low onset on the line).')
P('')
P('## 5. Hits, bar by bar (MEASURED, by band, on sixteenths)')
P('')
P('Sixteen cells a bar, four groups of four = the four beats. K = onset under 110 Hz (the kick\'s band). S = onset in 160 to 2500 Hz without a low onset (snare, tom or guitar attack: the band cannot tell which). X = both together. k = soft low onset. h = onset over 6 kHz only. A dot = nothing new starts. Thresholds: K 0.50, k 0.30, S 0.55, h 0.50 of the band\'s 99.5th percentile, a local peak within 30 ms of the cell. The same cells are in map.bands.json (the skill\'s form, 16 cells a bar), which is the file to lint against; map.json is the skill\'s own output, kept as printed.')
P('')
P('```')
P('bar   seconds   beat1 beat2 beat3 beat4   level')
for r in rows:
    c=r['cells']; P(f"{r['bar']:3d}  {r['t']:8.3f}   {c[:4]}  {c[4:8]}  {c[8:12]}  {c[12:]}   {room[r['bar']][0]:+5.1f}")
P('```')
P('')
P('### Where the backbeat sits (mean onset strength of the mid band on beats 1, 2, 3, 4)')
P('')
P('| Bars | 1 | 2 | 3 | 4 | Reading |')
P('|---|---|---|---|---|---|')
fold={'1-8':'0.78 0.23 0.41 0.64','9-16':'0.60 0.22 0.79 0.48','17-24':'0.48 0.34 0.92 0.70','25-32':'0.49 0.43 1.18 0.45','33-39':'1.00 0.97 1.10 1.14','40-41':'0.72 0.49 0.52 1.10','42-45':'0.99 0.46 0.78 0.78','46-53':'0.77 0.53 0.96 0.83','54-61':'0.78 0.58 0.80 0.76','62-69':'0.68 0.34 1.16 0.61','70-71':'0.16 0.42 0.36 0.84','72-78':'1.07 0.97 0.91 1.08','79-81':'0.80 0.45 0.40 0.33','82-91':'0.86 0.67 1.00 0.69'}
read={'1-8':'figures on beat 1 and beat 4','9-16':'beat 3 (half time)','17-24':'beat 3, then 4','25-32':'beat 3 (half time)','33-39':'every beat','40-41':'pickup on beat 4 of bar 41','42-45':'beat 1, then 3 and 4','46-53':'beat 3, with 1 and 4; on beat 3 of bars 46, 48, 50, 52 the mid hit stands alone','54-61':'no clear backbeat','62-69':'beat 3 (half time); beat 1 carries the low band','70-71':'pickup on beat 4 of bar 71','72-78':'every beat','79-81':'79.1 and 80.1 only','82-91':'beats 1 and 3'}
for k in fold:
    a=fold[k].split(); P(f"| {k.replace('-',' to ')} | {a[0]} | {a[1]} | {a[2]} | {a[3]} | {read[k]} |")
P('')
P('Nowhere does the mid band sit on beats 2 and 4 alone. Blows written on beats 1 and 3 stand; in bars 72 to 78 and 33 to 39 every beat carries one.')
open('../MAP.part1.md','w').write('\n'.join(o)+'\n')
print(len(o),'lines')
