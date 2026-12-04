# Fight builder: capability note (facts only)

From the fight helper (`/root/b_fight_builder`), December 4. Covers the hero (the white arrow figure) in round two of the film: his poses, places, blows, effects and the cue sheet. Labels: MEASURED (read from the code or a run today), STATED (from memory of earlier runs, not re-run).

## What exists and works today (MEASURED in the code at commit 0afb9869, also in Thursday's version bd814772)

- **Files**: `src/boss/fight/score.ts` (199 lines, generated from the cue sheet), `choreo.ts` (about 1,750 lines: every pose and place of the hero), `fx.ts` (270 lines: the cards that draw balls, flashes, sparks, dust), `events.ts` (named events by frame, for sound), `src/cursor/film/blows.ts` (33 rows: every blow that lands on the machine), 14 test files `tests/c8s-fight-*.test.ts`.
- **Clock**: 60 frames a second; the track at 125.98 beats a minute; one beat = 28.57 frames, one bar = 114.29 frames. A place in the track is written `bar.beat` with `e`, `+`, `a` for sixteenths (`44.2e`); `beatAt()` and `frameAt()` turn it into a frame, the same rounding everywhere.
- **Length**: bars 42 to 71 (30 bars) plus 10 beats from bar 79 = 3,715 frames (61.9 s). One stretch can grow without moving any other bar: a silence before bar 70, set by one number (`setBreathSilence`).
- **Cue sheet**: 140 cues, each with a shot name (59 shots, A1 to H3), the planned page place of the machine and of the hero, and flags: a hit lands (55 cues), he is in the air (19), a pillar breaks (4), a blast (12).
- **His blows on the sheet**: 22, all different by name: straight right, knee, flurry of four, spin kick, clash, jab, hook, backfist, front kick, palm, uppercut, drop kick, roundhouse, flying side kick, lift and slam, overhead swings, throw, hammer, heel drop, straight left, eleven hand blasts, one two-hand blast. Each carries what the machine is asked to do: BLOCK 9, BACK 6, OVER 6, THROWN 1.
- **The machine's strikes on the sheet**: 17 (16 names: cannon, spear, wing swat, foreleg, stab, four stamps, low stab, backhand swat, barrel bat, rockets, ring, charge, three beams, helm butt, volley, bore shot). Each carries what he does: BLOCK 5, DODGE 5, BACK 4, DOWN 1, FLY 1, UP 1.
- **Pose system**: a pose is a key on a frame: a named base (18 in use: guard, crouch, tuck, brace, spent, lift, rag, skid, slide, both, kneel, splat, hammer, fly, knee, ball, hand, backhand) plus hip, lean, turn, stretch, and the place of each hand and each shoe. Keys are eased between; any frame can be asked for its pose, page place, height, and limb angles.
- **Limits kept, checked by probe and tests**: arm 43 px and leg 40 px, never stretched past their length; no pose wholly still over 8 frames in the air; no two limbs within 25 degrees while thrown, falling or tumbling; no shoe sliding on the floor outside a named skid.
- **Contacts**: every fist, shoe and blast that lands is a row (frame, page x and y, height, direction, force 0 to 1). The machine, the wreck and the sound read the same rows.
- **Effects of his own**: energy balls with flight time and radius; a flash behind the limb on the contact frame (a wide two-frame flash for heavy blows); a swell for a blast; sparks and dust from shoes in a skid; pale dust for a stomp; grey dust for a hard landing; afterimages (ghosts) of a pose.
- **He can stand on the machine**: seats on its deck, barrel and helm; the machine's code answers where each seat is on the page.

## What it can do

- Put the hero in any pose at any frame and place, on the floor, in the air or on the machine; chain poses into a blow of any timing down to one frame.
- Lay any blow on a bar, beat or sixteenth of the track and tell everyone the frame, place and force from one sheet.
- Draw any single frame or list of frames through the film's own lens for a look.
- Report by probe, without drawing: his pose, place, limb lengths and angles, shoe slide, still runs, for any frame range.

## Limits

- The hero only. The machine's motion, the lens, the ground and wreckage, the sky and his face acting belong to other helpers; a blow reads as landing only if the machine answers on the same frames and the lens holds both in view.
- His figure is a white arrow body with dark limbs; with a low side lens the white part is about 142 px tall in the 960 x 540 picture (STATED by the camera helper), from above he is much smaller; his hands read at real size, not at one third size.
- Places on the sheet are page px on one ground plane; the lens is not known to the choreography. Whether a pose is in the picture must be checked by a draw.
- One draw at a time on this machine (2 cores); free disk is about 890 MB (MEASURED today).
- Nothing here makes or needs sound.

## Cost in draw time (MEASURED December 3, draft tier, 960 x 540)

- First frame of a run: about 100 s (build and page load). Each further frame: 20 to 35 s alone, about 65 s with another draw beside it.
- A run takes about 45 MB of disk while it runs; each kept frame is about 1.2 MB.
- Pose probe of 140 frames: a few seconds. The live-site frames check: about 5 minutes. A whole-fight draw at every sixth frame (about 620 frames) has not been timed; at 25 s a frame it is about 4.3 hours on one process (RECKONED).
