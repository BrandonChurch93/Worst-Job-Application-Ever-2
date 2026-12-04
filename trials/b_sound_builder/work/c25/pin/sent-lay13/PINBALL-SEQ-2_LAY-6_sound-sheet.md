# Pinball sequence 2, lay 6: sound sheet

By the sound helper (/root/b_sound_builder), December 4, 2026, clock read 6:06 AM MT (13:06Z). Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard this file and I cannot hear. Every number below is MEASURED on the file; how it sounds is UNKNOWN. Made free from the kept sounds and by code; no paid call; no sound in git. Whether it lies under a rough pass is for the director to say, not for me.

ON THE TAKE, the 720 clock: the take of the pinball builder's head a8e34fb6 (wip/b_pinball_builder-pinball), 720 frames: n 200 to 385, 186 frames (3.100 s). His speed, where he is and the film's rate are read from the take frame by frame; nothing is made up.

## The names it hangs on

officeLand 200, s02 200, shot2.1 200, ricochet.1 203, ricochet.2 208, ricochet.3 222, ricochet.4 227, ricochet.5 234, ricochet.6 240, slingOffice.1 245, slingOffice.2 255, slingOffice.3 264, slingOffice.4 273, cupsFast 283, slingOffice.5 283, slingOffice.6 293, smokeFirst 293, slingOffice.7 303, stormStart 307, gapTry 339, gapBatted 345, slingOffice.8 348, tripleAir 348, shot2.4 353, tripleKick 353, try2Pass 359, edge2 361, shot2.5 361, streetLand 366, slingCrack 372, wireHop 383.

## SAID OPENLY

- LAY 6 IS ON THE 720 CLOCK: the take of the pinball builder's head a8e34fb64c84028d3924de187cf62b71649d2652 (wip/b_pinball_builder-pinball, his head after the mend of the end, T91 C 4; against 14ea23ef, the head he named at 5:45 AM MT as the head to lay, no name and no frame moves and only rows 703 to 719 differ in his speed, by 0.11 of 36, MEASURED by comparing the two csv files; take.json sha256 03e22c8c..., frames csv 56eba969..., length 720, the 720 clock of T94). Span 2 is n 200 to 385. The script of sequence 2 is byte for byte the one of lay 4 (the last lay sent); only the take under it changed. His speed and where he is are read frame by frame; nothing is made up.
- WHAT IS LAID, by the take's names: a cup kicker's bang on the cup blows that sound (14 of the 26 before tripleAir; never two nearer than 4 frames) with coins on four of them; the top wall's dull knock on ricochet.1 to ricochet.6; the slingshot's crack on slingOffice.1 to slingOffice.8 (the id of the layout picks the left or the right one); four thunder cracks from stormStart; the gap of air from tripleAir to tripleKick; THE THUNDERCLAP on tripleKick, -13.0 by three frames (its step on the ladder); the dead knock and the ring's tick on try2Pass (the twin file is the same lay without the tick); a relay clunk on edge2; the Street's landing on streetLand; the slingshot's crack on slingCrack; the spark's tick on wireHop.
- Test A, Test B on the roll alone and Test B on the whole lay outside the 15 frames after a big blow: all empty (clean). Peak -1.5 dBFS; the limiter's deepest pull is -3.39 dB.
- UNKNOWN: all of how it sounds.

## Every number, MEASURED on the file (dBFS unless said)

- twin: PINBALL-SEQ-2_LAY-6_n200-to-385_ON-THE-TAKE_ringBefore-OFF_without-the-rings-tick_UNHEARD-by-any-person_take-56eba969.wav
- twin sha256: e2998b0da89c3ff61598893287027864d516f4f6aafbce87d5b9ccb7e5faa36e
- twin differs in frames: [359, 360]
- take csv sha256: 56eba969079735a919032468ad5682b5dfe401e0e7203c2f809e4555f7920d53
- take json sha256: 03e22c8c5ea88091415dec6fbd6b099c2779ca6a07b827f1890de8f9797d75c3
- seconds: 3.1
- master: -9.5
- runs over the border into sequence 3, frames and its loudest three frames there: [1, -83.8]
- peak: -1.5
- limiter deepest dB: -3.39
- cup blows: [200, 215, 231, 288, 298, 307, 307, 309, 310, 313, 315, 318, 320, 322, 325, 327, 329, 331, 333, 335, 337, 338, 340, 342, 343, 345]
- cup blows that sound (never nearer than 4 frames): 14
- cup blows in all: 26
- ricochets: [[203, office.top], [208, office.coffee.standup], [222, office.coffee.standup], [227, office.top], [234, office.top], [240, office.coffee.standup]]
- Office slings (the id picks sling.1 for the left, sling.2 for the right; the one on tripleAir is cut to 3 frames): [[245, office.sling.right], [255, office.sling.left], [264, office.sling.right], [273, office.sling.left], [283, office.sling.right], [293, office.sling.right], [303, office.sling.right], [348, office.sling.right]]
- Office slings before cupsFast, median of three frames: -21.7
- Office slings three frames each: [-21.0, -21.9, -21.5, -22.3, -20.8, -20.7, -20.0, -20.9]
- spark tick at wireHop, frame; 5 ms peak; lay 5 ms median round it: [[383], [-26.4], [-25.2]]
- gap of air, frames; lay by frame from tripleAir to tripleKick; roll alone: [5, [-19.7, -20.1, -24.0, -23.5, -23.5], [-24.0, -23.8, -24.1, -23.5, -23.5]]
- slings after the clap: [[372, slingCrack]]
- landings after the clap: [[366, streetLand]]
- names of the span with no sound laid: []
- the clap: frames from tripleKick to try2Pass, the clap's length in frames (full for 3, then falling to nothing one frame before the knock; 33 at most): [6, 5.0]
- lay by frame from the clap to 4 frames after the knock: [-11.2, -15.0, -13.7, -14.3, -20.2, -23.8, -21.2, -25.6, -19.3, -19.2, -17.8]
- roll alone on those frames: [-24.1, -23.8, -23.7, -23.6, -23.6, -23.8, -25.2, -25.6, -22.0, -19.8, -18.0]
- dead knock at try2Pass: 5 ms peak over the lay round it, its three frames, by octave over the lay: [4.0, -21.3, {125: -0.5, 250: -2.4, 500: 7.5, 1000: -9.1, 2000: -52.3, 4000: -69.1, 8000: -72.9}]
- the Street's landing at streetLand (kept ball-drop with the low thump of the kept stamp): its three frames; the lay by frame from 3 before it to 8 after: [-18.5, [-17.8, -17.9, -17.4, -18.3, -17.8, -19.6, -24.1, -23.1, -24.5, -20.6, -21.4, -23.9]]
- the first sample of this file less the last of the file before, of full scale; the largest step between samples in this file's first 10 ms: [0.018, 0.0673]
- sling after the clap: 10 ms over the lay round it, its three frames: [[5.0], [-21.7]]
- coins: [215, 231, 288, 298]
- thunder cracks: [307, 318, 329, 340]
- gains: {sland: 0.7, esl: 4.18, knock: 18.3, sling: 3.04, land: -5.85, kick: -3.32, thunder: 6.83, clap: 7.35, join: 9.02, tick: 13.31}
- iterations: 13
- clap3: -13.0
- storm loudest three frames: -15.5
- early kicks three frames: [-22.2, -21.2]
- landing three frames: -20.1
- storm kicks three frames: [-17.2, -17.2, -17.5, -17.9, -17.6, -18.3, -15.5, -16.1, -17.2, -18.4, -16.2, -15.7, -16.1, -17.4, -17.6, -18.1, -16.5, -15.5, -16.4, -16.6, -17.5]
- loudest three frames before the storm: -19.81
- clunk3: -18.7
- clunk by octave over the lay: {125: 18.4, 250: 1.4, 500: -4.3, 1000: -12.9, 2000: -33.0, 4000: -2.5, 8000: 7.0}
- storm mean: -17.0
- grind mean before storm: -23.1
- join: three-frame groups of the ball alone, 4 of sequence 1 then 12 of sequence 2: [-23.6, -22.8, -22.9, -22.1, -22.1, -24.3, -25.2, -25.5, -25.9, -26.3, -26.7, -26.5, -26.9, -26.9, -26.5, -26.3]
- join steps: [0.8, -0.1, 0.7, -0.0, -2.1, -0.9, -0.4, -0.4, -0.4, -0.4, 0.1, -0.3, -0.1, 0.4, 0.2]
- join: lift of the air-rush in dB (it has only the border's two frames of flight); lift of the roll at his landing, falling to nothing over frames: [9.02, 3.0, 12]
- speed first 30: [9.0, 8.9, 9.0, 9.1, 9.2, 9.0, 8.9, 8.8, 8.7, 8.7]
- air 10 ms: [-21.7, -19.2, -19.3, -20.8, -23.2, -24.0, -23.7, -24.2, -23.2]
- air ball 10 ms: [-23.6, -24.3, -23.7, -24.1, -23.4, -24.0, -23.7, -24.2, -23.2]
- after clap 50 ms: [-13.0, -17.7, -21.3, -18.3, -17.8, -21.8, -21.9, -24.3, -25.2, -25.3, -24.7, NaN]
- tick 5 ms peak, lay 5 ms median round it: [-24.4, -24.4]
- tick by octave over the lay: {125: -29.3, 250: -28.0, 500: -21.0, 1000: -16.6, 2000: 1.0, 4000: 4.1, 8000: 4.1}
- testA: []
- testB ball: []
- testB lay: []
- lowest10: -27.1
- room: -60.0
- rail touches told (frames of state rail after the kick, or names chuteRail.N), runs: []
- rail-screech by three frames in each run: []
- lay by three frames from the clap: [-13.0, -17.7, -21.3, -18.3, -17.8, -21.8, -21.9, -24.3, -25.2, -25.3, -24.7]
- half seconds lay: [-23.9, -23.5, -23.2, -19.1, -17.0, -18.8, -25.0]
- half seconds ball: [-25.4, -25.7, -25.3, -24.2, -23.9, -22.9, -25.3]
- stems peak: {roll: -12.2, air-rush: -7.3, cup-kicker: -10.0, coin: -16.7, thunder-crack: -3.8, thunderclap: 1.5, electric-tick: -12.2, rail-screech: -240.0, relay-clunk: -9.0, dead-knock: -12.8, sling-crack and landing: -11.5, sling-crack, the Office: -10.3, spark-tick: -14.2, street-landing: -9.3, the file before, carried on for 5 ms: -11.0}

## Files

- PINBALL-SEQ-2_LAY-6_n200-to-385_ON-THE-TAKE_UNHEARD-by-any-person_take-56eba969.wav: 595,244 bytes, sha256 9454dcb948b4322d2f5412d9d41aa7a0d73eac13293dcc6ae8ca5b43cafc8a31
- PINBALL-SEQ-2_LAY-6_n200-to-385_ON-THE-TAKE_UNHEARD-by-any-person_take-56eba969.mp3: 76,076 bytes, sha256 a8ee3910b08d44a1d825e8b7229a13fdd0fa1de5a718893e96bd1ca6bcae94cb
- seq2.json: 7,582 bytes, sha256 e0b76e765c9e36ab7a496105457f0ac687ceb9808410c62ea91ed28584129358
