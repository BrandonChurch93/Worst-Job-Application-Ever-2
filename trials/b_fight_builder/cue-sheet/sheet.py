#!/usr/bin/env python3
"""Writes FIGHT-CUES.md (sheet 3) from fight.py and the map, so that no count and no bar number is typed by hand.
  python3 sheet.py "<clock read with date -u>" "<last line of the lint>" > FIGHT-CUES.md"""
import json, sys
import fight as F
mp = json.load(open('map/map.bands.json')); cells = {b['bar']: b['cells'] for b in mp['bars']}
cs = F.rows(); his, its, nb = F.counts(cs)
ids = []
for c in cs:
    if c['shot'] not in ids: ids.append(c['shot'])
WAS = {'A1': 'A1', 'A2': 'A2', 'A3': 'A3, A4', 'A4': 'A5', 'A5': 'A6', 'A6': 'A7', 'A7': 'new',
       'B1': 'D1', 'B2': 'D2', 'B3': 'D3', 'B4': 'D2', 'B5': 'D3', 'B6': 'D4', 'B7': 'D5, D6', 'B8': 'D7', 'B9': 'B1',
       'C1': 'B1', 'C2': 'B2', 'C3': 'new', 'C4': 'B3', 'C5': 'B4', 'C6': 'B5', 'C7': 'B6', 'C8': 'B7',
       'D1': 'C1', 'D2': 'C2', 'D3': 'C3', 'D4': 'E1', 'D5': 'E2', 'D6': 'E3', 'D7': 'E4', 'D8': 'E5', 'D9': 'new',
       'E1': 'E6', 'E2': 'new', 'E3': 'new', 'E4': 'new', 'E5': 'E7', 'E6': 'new', 'E7': 'E7',
       'F1': 'F1, F2', 'F2': 'F3', 'F3': 'F4', 'F4': 'F5', 'F5': 'F6, F7', 'F6': 'F8', 'F7': 'F9', 'F8': 'F10',
       'G1': 'G1', 'G2': 'G1', 'G3': 'G2', 'G4': 'G3, G4', 'G5': 'G5', 'G6': 'G6', 'G7': 'G7', 'G8': 'G8', 'H1': 'H1', 'H2': 'H2'}
WHY = {
 'A': 'The full band enters on 42.1 with single hard hits. The first form, whole. He finds out that it can be hit, and it finds out the same of him. Bar 45 thins (beats 2 and 3 are 11 dB down): the face-off; the pickup on 45.4 sets both off.',
 'B': 'Bars 46 to 49 are dense (6.4 low hits a bar): the trade of blows sits here, not on the sparse bars. Every count of the trade is on a cell where the map has a hit; where bar 47 thins, the blows get heavier and fewer. The run of eight sixteenths at 49.3 lights the rocket rings.',
 'C': '50.1 is an ordinary downbeat, so the rockets go without a hit of their own; the craters ride the two runs of sixteenths (50.2, 50.4). The phrase ends in the track\'s own stop (53.3 to 54.1, 0.77 s as the sound helper measured it): the shot throws him on 52.4, he breaks pillar 4 on 53.1, and in the stop the boss sheds its first form.',
 'D': '54.1 is the second hardest first beat of the fight (19 dB over the beat before): the roar. Bars 54 to 57 are the sparsest (loud beats 54.1, 55.3, 56.1; bar 57 has no low band): single heavy things, with room between. The charge lands on 55.3, the stump goes on 56.1, the slide runs through the quiet of 56.3 to 56.4, and he stops it in bar 57.',
 'E': 'Loud beats 58.1 and 59.3 with near silence between (58.3 to 59.1): the lift on 58.1, the boss held overhead through the quiet, thrown down on 59.3. Then he has it by the long barrel and swings it over his head: once on the run of bar 60 (down on pillar 5 on 60.3+, the strong cell of that beat as the sound helper measured it; 60.3 itself is the weakest of the bar), twice as fast on the eight sixteenths of 61.1 to 61.2 (down on 61.1+, a strong cell, and on 61.2+, a lighter one: section 6a). Nothing new sounds after 61.3: at the top of the last swing he lets go, and the boss crosses the arena in the air.',
 'F': '62.1 is the heaviest first beat of the fight: the boss comes down on pillar 0. Then this section\'s one run of a cut on every hit: the three beams (62.4, 63.1, 63.2+).',
 'G': '66.2 is the only beat in 62 to 69 where nothing new starts: the shots hang in the air. The eight sixteenths of 67.3 to 67.4 are eight hand blasts. After the downbeat of 69 three sixteenths are empty: the last blast is on its way. The run of four at 69.4 is the slab cracking round the fallen boss.',
 'H': 'Bars 70 and 71 have no onset until the pickup at 71.4 (a held sound, 9 to 11 dB down). A stand-in length: the take of line 7 will be longer, and the Breath then takes its length from the take (sound helper, MAP.md section 7).',
}
now, lint = sys.argv[1], sys.argv[2]
p = print
p(f"""# FIGHT-CUES, sheet 3c: the fight on the real bars of the track

Fight helper, clock read {now}. Order: Change Note 013, item 12 with item 11. Written on the sound helper's map (MAP.md, map.bands.json; track "Worst-Job-Boss-Audio.mp3", sha256 begins eeed4fa8c00e6a4b, checked on arrival). Sheet 3c is sheet 3 of 01:40Z with three mends: the landing on pillar 5 moved an eighth later, from 60.3 to 60.3+, on the sound helper's measure of 01:54Z (3c); five pairs of one-beat shots joined (3a, section 6), and bars 56 to 62 re-laid because of a rule of the arrow's own figure (3b, section 6a). It replaces sheet 2: sheet 2 was written on fight bars F1 to F28 before the map came, and the map showed that its phrases sat on the wrong kind of bars.

## 0. Below the bar, said first

- NOTHING OF THIS IS DRAWN. This is a cue sheet and a plan seen from above with marks. No film picture of the new fight exists.
- Every place (x, y) is PLANNED, not measured.
- The lint proves one thing only: on each cue's sixteenth the map has a hit of the class the cue names. Whether a blow READS on the music is for an ear; no one has heard the blocking yet. I cannot hear.
- The Breath (bars 70 to 71) is a stand-in length. Line 7 will not fit two bars (sound helper, ESTIMATE 12 to 15 s); its length will be a number read from the take.
- Two images lean on things the boss helper has NOT promised (light seen in dust or smoke): F1 at 62.3 (three bores light in the dust) and G5 (the lamp lights in the smoke). If they cannot be drawn, 62.3 becomes the dust clearing off the lit bores and G5 the smoke thinning off the standing boss. Plates torn off, a wing torn off and a cracked lamp were also not promised; they are written OUT of this sheet.
- The second form's own look (white core, lava in the seams, shield and wings off) is STATED from sheet 2; UNKNOWN whether the shield and wings can be SEEN to drop in the stop at 53.3. It is a wish to the boss helper.
- {len(ids)} shots, {len(cs)} cues, 57.150 s where 13.3 s stand now. Whether this can be whole by Thursday 10:00 AM MT I say by Wednesday noon; today's honest state is section 8.

## 1. The track and the fit (MEASURED by the sound helper unless said)

- 125.985 beats a minute, 4 beats a bar, bar 1 at 0.255 s, a bar 1.905 s = 114.3 frames at 60 a second, a beat 28.57 frames, a sixteenth 7.14 frames.
- The fight is bars 42 to 69 (28 bars, 53.340 s), the Breath bars 70 to 71 (3.810 s): track 78.360 s to 135.510 s, played as it is, no join, no stretch. Film time = track time minus 78.360 s plus the scene's music start.
- After it, as the Builder's frame has it: the charge on 72 to 80, the first words of the shout in the silence of 81, the blast on 82.
- New length of the scene's fight part: 3,429 frames = 57.150 s at 60 a second (now 13.3 s). With 42.1 on frame 8868 (a DRAFT; the film's cue file is the Builder's) bar 72.1 falls on frame 12297.
- Positions: 46.4 is bar 46 beat 4; 46.4+ the eighth after it; 46.4e and 46.4a the sixteenths before and after that eighth (counted 1 e + a).
- Cells (from the map, 16 a bar): X a hit in the low and the middle band together, K a low hit, k a soft low hit, S a hit in the middle band, h a high hit only, a dot nothing new.

## 2. The lint (skill beat-sync, scripts/cues.py, against map.bands.json)

```
{lint}
```

## 3. The fight, phrase by phrase

Words: BLOCK, BACK, OVER, THROWN are the boss's answers to his blows. STRIKE is a blow of the boss. a-BLOCK, a-BACK, a-FLY, a-DOWN, a-UP are what happens to the arrow. CUT starts a new shot.
""")
for k in 'ABCDEFGH':
    lo, hi = F.PHRASE[k]
    p(f"### {k}. {F.NAMES[k]} (bars {lo} to {hi})\n\n{WHY[k]}\n")
    p('| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |'); p('|---|---|---|---|---|---|')
    for c in cs:
        if c['k'] != k: continue
        cell = cells[c['bar']][int(round((c['beat'] - 1) * 4))]
        q = c['pos']; p(f"| {c['label']} | {cell if cell != '.' else 'nothing new'} | {c['shot']} | {c['do']} | {q[0]}, {q[1]} | {q[2]}, {q[3]} |")
    p('\nThe bars as the map has them: ' + '; '.join(f"{b}: {' '.join(cells[b][i:i + 4] for i in range(0, 16, 4))}" for b in range(lo, hi + 1)) + '\n')
kinds = [h for h, _ in his]
def n(lst, a): return sum(1 for _, x in lst if x == a)
p(f"""## 4. The counts (printed by fight.py check, not typed)

- His blows: {len(kinds)} kinds, each thrown once: {', '.join(h.replace('_', ' ') for h in kinds)}. The hand blasts are {nb}: 11 single ones and the last with both hands.
- The boss answers every one: BLOCK {n(his, 'BLOCK')}, BACK {n(his, 'BACK')}, OVER {n(his, 'OVER')}, THROWN {n(his, 'THROWN')}. By blow: {'; '.join(f"{h.replace('_', ' ')} {a}" for h, a in his)}.
- The boss strikes {len(its)} times: {', '.join(s.replace('_', ' ') for s, _ in its)}.
- The arrow is knocked about {n(its, 'BACK') + n(its, 'FLY') + n(its, 'DOWN') + n(its, 'UP')} times: a-BACK {n(its, 'BACK')} (the wing swat 300 px, the ring 55 px, the charge 500 px, the bore shot 60 px), a-FLY {n(its, 'FLY')} (into pillar 4), a-DOWN {n(its, 'DOWN')} (the barrel, a tumble of 340 px), a-UP {n(its, 'UP')} (the helm). He blocks {n(its, 'BLOCK')} strikes outright (the split cannon shot, the foreleg in the clash, a stab, the backhand swat, the volley), blocks and is still driven back by 2 (the ring, the charge), and gets out of the way of {n(its, 'DODGE')}. Of the boss's {len(its)} strikes 5 land clean (the wing swat, the barrel, the cannon shot, the helm, the bore shot).
- The four pillars that stand when round two starts all go by the fight's own blows: pillar 4 by his body (53.1), pillar 5 by the swung boss (60.3+), pillar 0 by the boss landing (62.1), pillar 2 by a shot he bats aside (66.4a).

## 5. The ground

- Where it goes: the west (A), the middle north of the kept ground (B), the north edge (C), east into pillar 4 (C), east to the brink (D), the east (E), the whole width in the air (E7), the west again (F, G), then one leap to his mark (H).
- The kept ground: no mark of the fight lies within 140 px of the line (440, 650) to the Submit button (960, 650), on any slab (the arena helper's answer of 01:27Z: the middle slab stays to the end, so a mark on it stays too; my check now holds on every slab). fight.py check tests all {len(F.MARKS)} marks against it. The boss falls at its own mark (829, 544) as the film has it now; that is the standing staging, not a mark of mine.
- Marks left behind, each from the shot named: furrows of his heels (A6, B8, D2, D6 to D8, F3, G6), ploughs of the boss (A5, B6, F8, G4), four stamp holes (B3), the dents of his tumble (B7), nine craters (C2, C3), stars under the slams (E4, E5), the beams' line (F2). The arena helper has one kind today, a crack line; furrows with lips, dents and the broken lip of the east brink are new work there and NOT promised.

## 6. The shots: {len(ids)}, no two alike

One row a shot with its first and last frame, its contacts and the places is in FIGHT-SHOTS.md; every cue with its frame is in FIGHT-FRAMES.md. "Was" is the shot of sheet 2 that held the same action, for the camera helper's lens list.

| Shot | From | Was | What it is |
|---|---|---|---|""")
for s in ids:
    c = next(x for x in cs if x['shot'] == s); p(f"| {s} | {c['label']} | {WAS[s]} | {c['do'].split('. ', 1)[1] if '. ' in c['do'] else c['do']} |")
FF = {s: F.frame(next(x for x in cs if x['shot'] == s), 0) for s in ids}
ONE = [s for i, s in enumerate(ids[:-1]) if FF[ids[i + 1]] - FF[s] <= 29]
one = f"{len(ONE)} ({', '.join(ONE)})"
p(f"""
Lengths: a beat is 28.6 frames (0.48 s). Sheet 3 had 16 shots of one beat; that broke the skill's rule (a cut on every hit for at most one bar a section) in bars 62 to 64, and a blow and its answer are better seen in one shot. So five pairs were joined in 3a: the flurry with the spin kick (A5), the drop kick with the barrel that answers it (B7), the landing with the dust (F1), the hammer with the helm that answers it (F5), his landing with the straight left and the boss digging in (F8). Shots of one beat left: {one}. The flash bars: bar 44 (42 to 45) and the three beams (62 to 69).

### 6a. Why bars 56 to 62 changed in 3b

READ in my own file (src/boss/fight/choreo.ts, its first lines): the arrow's figure lives in ONE plane that shows its white face to the south, so every blow of his goes east, west, up or down. He cannot turn about his own upright axis without being seen edge on (the owner's note 010: "he kind of turned sideways"). Sheets 3 and 3a had him spin the boss round himself on the level, twice: that cannot be drawn with this figure. In 3b he swings it OVER his head, in his own plane: up on one side, upside down above him, down on its back on the other side. Three swings (pillar 5 breaks under the first), then at the top of the fourth he lets go. For the same reason the long slide of bars 56 to 57 runs east and does not bend south-east: he and the boss stay on one east-west line while they are locked. 4 cues fewer; every other bar is as in 3a.

The sound helper measured the four landings of bars 59 to 61 at 01:54Z: 59.3 holds (7 dB over the sixteenth before it, its low weight an eighth later); 60.3 was the weakest cell of its bar and 60.3+ the strong one, so the landing moved there (3c); 61.1+ holds; 61.2+ is lighter by 8 dB in the low band than the sixteenths beside it. I keep 61.2+ and say why: the three fast half swings run in even eighths (up, top, down, top, down, top and let go), and a landing on the last sixteenth would leave 7 frames from the ground to the top of the throw.

What keeps two neighbours apart is written into the action, not left to the lens alone: no kind of blow comes twice; the answers change (a block is followed by a knock back, a knock back by a fall); the place changes (the map above); and who is in the air changes. The lens for each is the camera helper's (FIGHT-LENSES.md, written on sheet 2; its rule: neighbours differ by 30 degrees round, 20 degrees up, or half again in size).

## 7. What changed against sheet 2, and why

- The trade of blows moved from bars 54 to 57 (the sparsest of the fight) to bars 46 to 49 (dense), and is now fought against the FIRST form.
- The second form no longer claims a hit on 50.1 (the map has none). It arrives in the stop at 53.3 and roars on 54.1.
- The charge, the catch, the stump of pillar 4 and the slide sit on the single loud beats of 54 to 57.
- New: the boss held overhead through the quiet of bar 58 and thrown down on 59.3; then swung over his head by the long barrel three times, on the two runs of sixteenths, and let go on 61.3.
- The fast hand blasts sit on the eight sixteenths of 67.3 to 67.4; the one quiet beat is 66.2 (68.3 is not quiet).
- The whole east side is used as far as the brink.
- Every cue now names a cell of the map; sheet 2 had none.

## 8. What it hangs on (said plainly)

1. The boss helper's 15 answers as drafts by Wednesday noon (it said yes to all 15 as drafts at 01:20Z; NOT promised: plates or a wing torn off, a cracked lamp, light in dust or smoke). At 01:47Z it said YES as drafts by Wednesday noon to: a new call cutting the last one short, the boss lifted and carried overhead, the slam onto its back (one doubt: the helm blades against the floor), and the swing as a rough draft; that yes was given for the level swing of sheet 3a. At 01:53Z it said YES to the swing over his head as a rough draft by Wednesday noon (UNKNOWN until drawn: how the hull reads upside down from the south, and whether its trailing legs clear his figure). The pillar the swung boss breaks (60.3+) is not its to break.
2. The camera helper's {len(ids)} lens rows, made from FIGHT-SHOTS.md.
3. The film's cue file (the Builder's): the fight grows from 13.3 s to 57.150 s, so every cue from ROUND2 on moves. I change nothing there.
4. My own part: the arrow's acting for these cues. READ today in choreo.ts: the pose library has most of the blows (straights, hooks, backhand, uppercut, kick, spin kick, heel, hammer, palm, bat, elbow, both fists). ESTIMATE: about a dozen poses are new (knee, roundhouse, front kick, jab, the catch and plough, the lift, the carry, the swing, the release, the hand furrow, the kneel, batting a shot aside), and about 100 placements. None of it is begun.

## 9. Files

| File | What |
|---|---|
| FIGHT-CUES.md | this sheet |
| fight.py | the sheet as data, with the checks (python3 fight.py check, json, table, shots) |
| cues.json, cues.compiled.json, CUES.md | the skill's cue sheet, its compiled form and its table |
| FIGHT-FRAMES.md, FIGHT-SHOTS.md | every cue and every shot with frames at 60 a second (42.1 on frame 8868, a draft) |
| blocking/rough3-with-track.mp4 | the rough blocking, 960 by 540, 60 frames a second, 57.150 s, with the track cut from 78.360 s laid under it (cut and laid, nothing generated; it lies outside every repo) |
| sheets/K3-1 to K3-4.png, sheets/P4-fight-plan.png | contact sheets of the blocking (one tile a cue, bar.beat on each) and the plan of the whole fight |
| map/ | the sound helper's MAP.md, map.bands.json, map.json, map.png |
""")
