# Pinball: one sound per kind of thing a ball hits. A table to rule on; nothing is laid.

Written 2026-12-02, clock read 08:31Z. From the pinball helper's 261 hit events of join cb4be3a6 (film frames 4758 to 7277). Nothing generated, nothing spent, no file in audio/kept touched. A model cannot hear: every figure is MEASURED unless marked.

## The table

Each sound is a cut of kept sounds (the first tens of milliseconds of a thing being struck), filtered, peak 0.316 at full speed. Every one reads NONE by the pitch measure.

| kind of thing | hits | sound, from which kept files | length to -40 dB | where its energy lies | takes |
|---|---|---|---|---|---|
| wall | 51 | touch-wall: ball-drop, first 75 ms, under 2.5 kHz; pin-target, first 70 ms, under 2 kHz | 45 and 63 ms | 120 Hz to 3 kHz, nothing above | 2 |
| post, and a sling face that does not kick | 20 + 12 | touch-post: slab-drop.2, first 90 ms; drop-target.1, first 70 ms, under 2.5 kHz | 65 and 61 ms | 500 Hz to 3 kHz | 2 |
| guide rail | 22 | touch-guide: flipper-save, first 60 ms, above 1.5 kHz; reel-stop, first 45 ms | 45 and 37 ms | above 3 kHz | 2 |
| a ball on a bat | 23 | touch-bat: key-tap with skip; pin-kick, first 70 ms, under 1.2 kHz | 44 and 58 ms | 120 Hz to 3 kHz, nothing above | 2 |
| building | 26 | touch-building: drop-target.2, first 85 ms; row-open, first 80 ms | 74 and 71 ms | 120 Hz to 3 kHz | 2 |
| steel on steel | 85 | touch-steel: flipper.2, bumper.4, flipper.3, first 40 to 45 ms of each, above 2 kHz | 33 to 37 ms | above 3 kHz (74 to 91%) | 3 |
| clear on steel | 18 | touch-clear: ball-open, first 35 ms, with a little of the steel sound under it | 26 and 27 ms | above 3 kHz (90%) | 2 |
| shut lift door | 2 | touch-door: doors-slam, first 110 ms | 94 ms | 50 to 500 Hz | 1 |
| bumper that does not fire | 2 | the kept pin-bumper, at the level its speed gives | as kept | as kept | 1 |

The 9 clear on steel hits that sound today keep their flasher. The 178 turns where nothing is touched get no sound. The 97 spans come after.

## The level

Level in dB = 20 x log10(speed / 40), never above 0 and never under -20. Ball on ball uses 60 in place of 40, since two balls close on each other up to 79 ball widths a second. So the fastest hit plays at peak 0.316, the middle hit (26 ball widths a second) at about 0.21, the slowest at 0.03. The standing hits he called pretty good play at 0.562 (bumper, sling, flipper), so the loudest new sound is 5 dB under them. No pitch offset on any of them (update 13 point 4): level and take vary, nothing else.

## Does the mix thin close cues today

No. READ in src/audio/mix.ts: every cue is laid at one level, and the only thinning is that the same cue on the same frame is laid once. Nothing is thinned in the pinball scene today. Today's 238 pinball cues reach 9 starts in a tenth of a second and 33 in half a second.

## Why a ceiling is needed

With the 261 new events and no rule: 17 starts in a tenth of a second and 44 in half a second (film frames 6840 to 6870, six balls in the street). 51 of the new events start between one frame before a standing hit (bumper, sling, flipper, target, spinner and such) and 3 frames after it.

## The ceiling: two ways, one to choose

Way 1, pushed down, not dropped (my pick). Every hit keeps a sound.
1. Two things met by one ball on the same step (10 pairs): one sound, the faster one's.
2. In any tenth of a second the 4 fastest new hits play at the level their speed gives; each further one plays 12 dB lower.
3. A new hit on the frame of a standing hit, or up to 3 frames after it, plays 6 dB lower.
Result: 251 sounds for 261 contacts, each contact with a sound within one frame; the 10 left out are the slower halves of the corner pairs.

Way 2, dropped. Rule 1, then: the same kind does not start again inside 2 frames (the faster stands), and at most 4 new sounds start in any tenth of a second (the fastest stand).
Result: 146 sounds; 186 of 261 contacts have a sound of their kind within one frame, 221 have any new sound within one frame; 115 are silent (10 corner pairs, 61 behind a faster hit of their kind, 44 over the ceiling). With at most 3 in a tenth of a second: 124 sounds, 137 silent.

The figures 4, 12 dB and 6 dB are working values for his ear, not final.

## Kinds that cannot be made from the kept sounds

None is missing: every kind has a sound cut from kept sounds. UNKNOWN for all of them: whether it sounds like that thing to his ear. The two I trust least by the measure, because no kept sound is that thing: steel on steel (no kept sound is two steel balls meeting) and the guide rail (no kept sound is a ball on a wire). A new sound of 0.5 s costs 6 credits a take (STATED ledger rate): steel on steel with three takes 18, the guide rail with two takes 12. All nine kinds new, one take each, 54.

## One thing to rule on before laying

audio/kept is not mine to touch. So I would make these sounds in the mixer itself, from the kept files, by a small table in src/audio (which kept file, how many ms, which filter), with the level and the ceiling there too. No file enters audio/kept and no ledger row is made. The other way is that you file them as kept sounds. The events reach the film only; the live site sends none.

## To hear them alone

PINBALL-TOUCH-SOUNDS_alone_each-kind-at-speeds-10-25-40.mp3: each kind three times, at speeds 10, 25 and 40, in this order: wall 0.0 s, post 1.5, guide rail 3.0, bat 4.5, building 6.0, steel on steel 7.5, clear on steel 9.0, door 10.5. At film level, not from the film.
