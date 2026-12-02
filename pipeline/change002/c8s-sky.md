# C8-S4 spike: sky and far background of the boss page, film only

Written 2026-11-30 08:30Z. Branch agent/c8s-sky from origin agent/trial-p18 = ee2da368. A spike for the plan, not the build.

## What is in it

One new file, src/arena/beyond.ts, made by src/arena/index.ts only when the page is not live. It is posed from the view and the low share of the lens, seeded, and writes nothing to the stage.

- From above: lightning that answers each break, the big gun, the arrow struck flat and the boss struck (three strokes); its light on the floor from a seeded side; long shadows of the standing pillars, panes and the boss thrown away from that side; a storm shade that closes in from the page's edge as the bar empties; the red turn of the second stage; ash that falls and embers that rise from the seams, their number tied to the bar.
- Low: a cloud deck lit from below in place of the flat gradient, a far burning ground below the horizon, and a skirt of broken plates past the apron, a share of them heaved up on edge.

## Decisions

- The shade multiplies what is under it (blend DstColor, Zero). The first try, a dark laid over with light added, washed the picture pale: the floor is brighter than white before the grade.
- The sky is drawn with the see-through things and adds its light (transparent, additive, order -49). The dusk sphere and the finish's own effects of src/boss/finish/fx.ts are not under the same scene root as the arena (a walk of the scene from the arena's root finds no mesh of order -50). As a solid thing the sky was covered by the dusk; as a see-through thing that replaces what is under it, it covered the finish's burst at 9800 and the wisps over the beam at 9880. Adding keeps both. The cause of the order between the two is not found.
- The skirt's plates below the floor are hidden by the floor's own edge in every low view, so 40 percent of them stand heaved above it.
- The lightning's shadows are flat quads from the view's boxes, not the renderer's shadows: src/core/renderer.ts stays untouched.
- Embers and ash are drawn no wider than 2.2 percent of the picture's height and fade by the same share: near the low lens they were wide flat discs.
- The storm and the motes are hidden by nothing after the boss falls: see Not done.

## Measured

Draft tier, preview 960 x 540, the least of three draws of the same frame after a first draw (so drawing only), seconds a frame. Script /tmp/sess/kf2.mjs.

| frame | before ee2da368 | after | more |
| --- | --- | --- | --- |
| 9189 | 2.41 | 2.43 | 0.8 percent |
| 9327 | 2.49 | 2.49 | 0.0 percent |
| 9480 | 2.41 | 2.42 | 0.4 percent |
| 9800 | 1.89 | 2.06 | 9.0 percent |
| 9880 | 2.58 | 2.75 | 6.6 percent |

Aim: under 10 percent from above, under 25 percent low. The same frame's three draws spread by up to 0.73 s (9189: 3.16, 2.45, 2.43). The live still and the stills by beat below were drawn one commit earlier (cfa03023), before the sky was made to add.

Live: a still of the boss page at rest (stage mode live), head against the base's src/arena/index.ts: 0 of 518,400 px different. The stills by beat are drawn by a film stage and do change (boss.slabs at 0.46, boss.finish at 0.35 and at 1: 513,241, 301,466 and 518,385 px different), so the keys boss-fight and boss-down of config/showcase.json draw differently from references/approved/boss-fight.png and boss-down.png.

## Kept hashes

No test draws a film frame of the boss page and keeps its hash: `rg -l "renderFilmFrame|renderJob|openSession|drawStill|toMatchSnapshot|pixelmatch" tests` gives no file. The kept hashes in tests/b-video.test.ts, tests/stage.test.ts, tests/polish-gate.test.ts, tests/polish-port2.test.ts, tests/polish-save2.test.ts and tests/polish-keys2.test.ts are of the stage's state or of lists, which this file does not write. No kept number was remade. tools/lib/hashes.mjs lists the boss unit's folders as src/pages/step4 and src/boss; src/arena is not among them.

## Tests

- New: tests/c8s-sky.test.ts, 5 tests (the strokes after a hit and none before, what they answer, the same answer to the same view, the storm with the bar and the stage, made only when the page is not live and no clock or chance of its own).
- Fails with this file and is not changed: tests/b-camera.test.ts, "the arena stood upright for a low lens (NEEDS) > at 0, and with nothing said, every body of the arena is where the code before the change had it". It keeps a count and a sum of every body under the arena's root (n 14721, sum 61176224.23649907); the new group under that root makes it n 15072, sum 57525247.5930984. It passes with the base's src/arena/index.ts (36 of 36). The kept number is not remade. Two ways out for the build: hang the group beside the arena's root, or remake the number on the Builder's word.
- Run on the last source of the spike: tsc EXIT 0; 7 files (c8s-sky, arena-*, b-camera): 79 passed, 1 failed (the one above), EXIT 1.
- Run one commit earlier (cfa03023): 31 files (c8s-sky, arena-*, b-boss*, boss*, bosslook-pose, b-camera, harness-chunks, harness-parts, harness-local, pack-site, site-loading, fix-packs): 381 passed, 1 failed (the one above).

## Not done

- After the boss falls the red turn and the embers stay over the whole floor (still boss.finish at 1). The aftermath is item 13.
- The shade lies over the fighters and the bar as well as the floor.
- The flash's side is seeded for each hit, not tied to where the hit was.
- At 9880 the sky is nearly dark: it is shown by the room's own beam share, as the dusk is.
- The heaved plates read as dark blocks at the horizon; none is lit by the far ground.
- The sky's light adds over things that write no depth: some flying pieces at 9800 look lit through.
- The far ground on the dome has no parallax. No towers, no breaking horizon, no beam through the clouds, no fire falls, no rings.
- The whole suite was not run.

# Round 2 (build order of Nov 30)

## Decisions

- The room light is one curve of the film frame, `roomLight` in src/arena/roomlight.ts. Its frames are the cues by name from src/boss/film/cues.ts (the camera helper's file) and its clock is that file's `filmFrameNow()`. The file keeps no clock and no cue frames of its own.
- The film frame is the one thing that tells a frame of the real film from a still by beat (both are drawn by a film stage). Everything of the sky is made and shown only while `filmFrameNow()` is not null. Stills and the live site read null.
- The sky's group hangs beside the arena's root (same parent, same place, turn and size copied at each pose), not under it: the kept count and sum in tests/b-camera.test.ts stay.
- The dark of the room: `roomDimNow()` = 1 - ROOM.dark * roomLight * (1 - ROOM.strike * stroke squared). The ground's wiring writes it to `room.light` and `room.env` at each pose of a film frame and puts both back to 1 at the first pose that is not one. While the finish's figure is up its quake writes both after the ground: it needs the darker of its own dim and the room's (lines mailed, not committed: the file is not the sky's).
- ROOM.dark 0.95: 0.84 left the floor at about 110 of 255 at dusk (the picture's curve lifts a little light a long way); 0.95 leaves about 45.
- The stroke gives light back by its square: a dying tail of 0.13 lit the whole floor to mid grey with a straight share.
- The boss struck answers with the first stroke alone at half strength; breaks, the big gun and the arrow struck flat keep three. In the last volley the boss is struck about once a second and three full strokes each time left the room lit for most frames.
- The red wash is gone from the veil. The storm no longer has `close` and `red`, only `amount` (ash and embers).
- In a frame of the real film the finish's dusk sphere is off (line mailed, not committed) and the sky is opaque, drawn first, read against depth.

## Tests changed (all the sky's own)

- tests/c8s-sky.test.ts: "keeps the storm away until the boss has formed..." replaced by "has no ash and no embers until the boss has formed, then more as the bar empties" (the storm has only `amount` now). New: "says where on the page the hit it answers was". "answers the arrow struck flat, the big gun and the boss struck" now pins one weaker stroke for the boss struck. "is made by the ground only when not live..." now pins the film frame and the place beside the root.
- tests/c8s-roomlight.test.ts: cues and clock read from src/boss/film/cues.ts; "imports nothing..." replaced by "keeps no clock and no cue frames of its own, and reads no chance"; new: the room's dim by day, at dusk and under a stroke. The test sets the film frame itself (as tests/k-film-cues.test.ts does) and puts it back to null after each test.

## After the ruling on the first dark room

- `roomLightApply()` in src/arena/roomlight.ts is the one writer of the room's dim. It also writes the dusk's colour into the key's and the fill's colours of the look (`look.key.colour`, `look.dome.colour`), mixed from the day's by roomLight, and puts the day's back exactly when no film frame is drawn. The renderer reads both at every sample; the key's direction it reads once, so the direction cannot be turned. ROOM.tint: key 0.56, 0.72, 1.0; fill 0.44, 0.6, 1.0. ROOM.dark 0.93 with the tint (the blue takes light of its own).
- The dusk is held through the WALK (0.96 at WALK, 0.9 from WALK + 240 to the end). The opening is the shaft alone.
- The shaft: the veil gives back the day inside a soft disc where the boss fell (the Submit button), by roomShaft. It multiplies what is under it by more than 1; the picture is kept in floats before the curve.
- The low light of dusk: the same drawn shadows the stroke throws now lie from every standing thing away from the key's side (BEYOND.low), longer and darker as roomLight rises. A stroke takes them over for its instant.
- Cloud shadows drift over the middle of the floor in the veil (BEYOND.veil.drift).
- The sky is cold: the under-light of the deck is a thin band at the horizon and strongest toward one side (BEYOND.deck.band, toward). From ARMS the sky falls to a fifth over 1.5 s and comes back at FIRE (BEYOND.deck.charge).
- The veil and the shadows draw at orders 5 and 4, under the arena helper's lava (6 to 10) and every glow: the shade no longer darkens fire, lamps or embers. Each of the sky's meshes carries userData.order.
- MEASURED at frame 10300: the room's light is 0.43 there in the first sheet and nothing else lit it; the floor pixel was (150,147,143), the same as at 8000. The lens is close on open floor there.
- Needed in src/app.ts (the camera helper's lines, mailed): `roomLightApply()` after each of the two `setFilmFrame(` lines. The arena's part is not there before film frame 7644, so nothing of the sky's runs from DARK to ARRIVAL without it.
- The shaft lies at FALLEN of src/boss/plan.ts, not at the boss's last place of the fight: MEASURED at 10300 the view gives the boss at 829, 543 while the button lies at 960, 650.

## Bolts, the torn deck, the cone of light

- b87adcc4 is the three lines in src/app.ts alone, on the Builder's yes. The two lines in quake.ts and fx.ts stay local and uncommitted; mailed to their owners.
- Bolts that show: one ribbon mesh (BEYOND.bolt), a wandering channel from the deck to the floor with forks, turned to face the lens in the vertex shader, additive, drawn over everything (order 32). It shows only for a full stroke (breaks, the big gun, the arrow struck flat, and the strokes the film's cues call), not for the boss's small hits.
- `boltOf(frame, seed, arrow)`: the strokes the film's cues call (BEYOND.bolt.at, a cue and frames after it). A called stroke lands beside the arrow (240 to 420 px from it), since the lens is where the arrow is, and never off the page. Every stroke that would land nearer than 240 px to the arrow is pushed out to 240, and the channel comes in from the side away from the arrow. When the camera helper's arrowAt(frame) is pushed, it replaces view.arrow here.
- The shadows a stroke throws are thrown from where the bolt lands.
- The tear (BEYOND.tear): from FIRE the sky's shader opens a lane of clear sky along the beam's line (the view's finish or scorch line), projected on a deck 900 px up, running out at 30000 px a second, with fire on its rim. From the WALK the same shader opens a round hole toward the side the shaft comes from.
- The cone (BEYOND.cone): one ribbon from 900 px up and to the key's side down onto the button, running on past it while it fades, with slow noise in it for the dust. Additive, order 31.
- Cloud shadows made darker (veil.dark 0.78, a steeper edge).
- Test added in tests/c8s-sky.test.ts: "calls a stroke at the film cues of its list and none outside the film, and lands it beside the arrow, never on it and never off the floor". It caught a landing off the page on its first run; mended.

## The key lowered at dusk: tried, not kept

- Tried on the Builder's leave: the renderer re-reads look.key.direction at every placing (a private `lean()` called first thing in `place()`, 1 line in the constructor) and roomLightApply mixes the direction from the day's (-0.65, 0.6, 0.36) to (-0.65, 0.6, 0.16) by roomLight. The patch is kept outside the tree, not committed.
- MEASURED at 8000 on the draft: seconds a frame 2.33 (2.41 without it), so no cost. Floor pixel (480,420): (129,115,120) without, (120,103,106) with.
- What it does: the flat floor loses key light and goes a more even grey; the pillars' shadows do not grow long, they fade. Two causes, both outside the sky's files: the key's area is wide (radius 0.34 rad, so a shadow softens fast with height), and shadows are worked out in a world where everything above 8 px keeps a fifth of its height (look.shadowHeights, written into the surfaces' shader when they are made, src/post/studio.ts).
- Decision: not kept. The drawn long shadows stay until the Builder rules on the squash.

## Where a bolt lands, the wheel, the charge

- Where a full stroke lands: a flare (one point sprite, additive, order 33) and, for the strokes the cues call, a ring in the veil that races off at 2600 px a second for 0.45 s and lifts the floor's light in its band (BEYOND.land).
- The power-up: the veil carries a wheel of dark arms turning about the arrow with a gold eye, from POWERUP until ROUND2 (BEYOND.wheel).
- The charge: eight weak single strokes between ARMS and FIRE, faster and faster (BEYOND.charge). The sky's charge dark gives way to a stroke by its square, so a weak stroke hardly lights the sky.
- The veil's cloud shadow reaches farther in from the left, right and bottom (reach 0.72 closed) and less from the top (veil.top), where the bar is.
- tests/c8s-sky.test.ts: the called strokes' test also checks the charge strokes (all before FIRE, none at FIRE) and `since`.
- After the first look at the ring and the wheel (neither showed): the cloud shadow no longer waits for full dusk (it is at full strength from roomLight 0.63) and has edges; the ring is brighter with a dark band behind it; the wheel is wider with hard arms; the lane is narrower with a hot rim; the charge strokes are weaker (0.18) so the sky stays dark through the charge.
- The room at day through the power-up (the acting helper's finding): MEASURED at 8780, floor pixel (60,480): (152,160,178) without the two quake.ts lines, (90,96,107) with. The mend is those two lines, with the camera helper.
- The full suite on 9c7d1bf9: 27 failed, 3054 passed, 40 skipped; the same 27 fail on the base ee2da368 (26 in tests/config.test.ts on film.maxSeconds, 1 in tests/b-video.test.ts on a stage hash, received cc9a1933 on both).
- arrowAt(frame) of the camera helper (agent/c8s-camera 265096cf) is not taken yet: its commit stands on files this branch does not have (src/boss/film/path.ts, shots.ts). Once the trees are joined the one line in beyond.ts is: the arrow for the bolts is `arrowAt(frame) ?? view.arrow`.

## The lightning rebuilt, the gold pool, the blown ring (on the Builder's two rulings)

- The lightning of 9c7d1bf9 and 10fedd46 was not taken (from above a bolt read as a white crack on the floor; one crossed the boss). Rebuilt in src/arena/beyond.ts:
- A strike falls on a beat of the film and on one thing: BEYOND.bolt.at lists each as a cue, frames after it, whether it is a big one, and the things it may strike in order (a pillar's top, a corner gun, a seam junction). `boltOf(frame, view)` takes the first that stands, lies 200 px or more from the arrow and 300 px or more from the boss's middle. It lives 3 frames; its flash is 1 on its frame and dies in about 4; a big one flashes again 3 frames later at half.
- The room, the floor and the hard shadows answer the strikes only. The hits (`flashOf`) light the cloud deck only, at half.
- From above no channel is drawn: the flare on the struck thing, the cold flash from the strike's side, the shadows thrown away from it. The channel in the sky is drawn only for a low lens (upright over 0.3), from the deck down to the thing, and is hidden by what stands before it.
- The charge strokes are gone (BEYOND.charge removed).
- The arrow for the guard is `view.arrow` until the camera helper's `arrowAt(frame)` is in this tree; then the one line is `arrowAt(frame) ?? view.arrow`.
- tests/c8s-sky.test.ts: the test "calls a stroke at the film cues of its list and none outside the film, and lands it beside the arrow, never on it and never off the floor" is REMOVED, since strikes no longer land beside the arrow. In its place: "strikes on the beats of the film only, each one thing that stands, clear of the arrow, of the body of the boss and of the health bar" and "does not strike a pillar that has fallen".
- The wheel of dark arms at the power-up was not taken. In its place (BEYOND.pool): the room dims evenly by up to 0.35, a pool of warm light lies on the floor round the arrow and falls off with distance, and the shadows of what stands are thrown outward from the arrow and grow with the power. For a low lens the deck above the arrow turns slowly round an opening lit gold from below. No film frame between POWERUP and ROUND2 has a low lens in this tree, so that part is not seen yet.
- The lane at FIRE was not taken. In its place: (a) BEYOND.blow: the deck above the arrow is blown outward as a ring of banked cloud with a lit, ragged rim over 40 frames, darker clear sky inside; glow inside the cloud near the ring on each of the five breaks, no drawn bolt; (b) BEYOND.dome2: a dome of light on the skyline where the beam leaves, growing through the breaks and lighting the underside of the far clouds.
- Depth in the sky (BEYOND.depth): a second, nearer, darker layer of scud that drifts against the deck; cells in the deck that a stroke lights from inside; columns of smoke on the skyline from STAGE2, lit from below.
- The veil's drifting cloud shadow is kept out of the top band (veil.bar), where the health bar is.
- Not done: the film-only squash value in src/post/studio.ts for long shadows (the drawn wedges stay until then); the strike points are mailed to the wreck helper for scorch and sparks.

## Long shadows by the film-only value, the wedges gone, strikes that stay true when things are broken

- 904d364f is ONE NEEDS commit in src/post/studio.ts: `shadowTall`, a value added to the share of its height a thing keeps for its shadow (look.shadowHeights.keep). It is a uniform of the shadow pass and of the surfaces made by `studio()`; 0 by default, and a uniform nobody sets is 0, so the default is the look's own value. MEASURED on that commit alone: live site 8 stills 0 px against ee2da368; film frames 600, 2400, 4000, 5600, 7000, 7400 0 px against ee2da368; tsc EXIT 0.
- src/arena/roomlight.ts sets it in `roomLightApply`: ROOM.tall (0.4) for film frames from DARK to the scene's last frame, 0 otherwise and when there is no film frame. One value for the whole scene, not a ramp: the still things' shadows are kept from frame to frame (src/core/levelShadows.ts) and a value that moved would leave them behind.
- tests/c8s-roomlight.test.ts CHANGED: "keeps no clock and no cue frames of its own, and reads no chance" now expects a third import line in roomlight.ts, `import { shadowTall } from '../post/studio'`.
- The drawn wedges of dusk are gone (BEYOND.low removed). The wedge mesh is still used for the instant of a strike and for the shadows thrown outward from the arrow at the power-up.
- The wreck helper's answer (MEASURED by it from the boss helper's list of breaks): by the frames of my first list most of the things were already broken (guns 1 and 2 from 9068 and 9073, pillars 7, 6, 3, 1 in round one). The list of breaks is not in this tree, so my draws showed them standing. Mended so that it holds once the trees are joined: a corner gun is off the list once a break of the view has passed within 40 px of it (BEYOND.bolt.gunWide); every strike's list ends on seam junctions, which are always there; the lists are reordered toward things that stand late.
- tests/c8s-sky.test.ts CHANGED: "does not strike a pillar that has fallen" is now "does not strike a pillar that has fallen or a corner gun a break has passed through, and still strikes a thing".
- The flare on a struck thing is smaller (170 px wide, was 300) and dies within its 3 frames by the cube.
- DARK to ARRIVAL: MEASURED in this tree, drawn in order from a fresh session at 7560, 7600, 7638: the form page dims evenly to a blue grey, with or without the two quake.ts lines. It is a fade, not a front. The front waits for the camera helper's hook into the form page's film path.
- A trap of the draw: a frame of the form page drawn AFTER frames of the arena in the same session shows the arena's plates and cloud shadows over the form page. Frames drawn in order do not.

## The bolt rebuilt (after the ruling on r2-strikes)

STATED by the Builder: the bolt read as a lamp (a round ball from above, a short thick capsule from the low view). Wanted: a thin jagged branching path from the cloud to the thing, core 3 to 5 px at 1920 with a glow, 1 to 2 frames full, 4 to 6 frames of afterglow; from above a hot point of at most 60 px with tendrils over the floor and the struck thing lit hard.

Decisions:
- The bolt's ribbon is now as wide on the screen as its numbers say, counted in px of a picture 1080 high (`BEYOND.bolt.ref`), so it is as thin in every lens. Core half width 2.2, with the glow 16.
- 44 steps, 4 forks in the lower half of the channel.
- Full for 2 frames, alive for 7 (`full`, `lives`), the afterglow starts at 0.4 and dies by the square; a big one is brighter again on its frame 3.
- From above no channel: the hot point (56 px, was 170 px of the page), a line down the thing to its foot, and 6 tendrils of 70 to 130 px from the foot over the floor, each kept within a quarter of its length to the side, so none comes within 60 px of the arrow.
- The top of the struck pillar or gun is lit (a square the size of its top, strength `top`).
- The strike's end, the hot point and the lit top now stand where the thing's top really is in the film's lenses (the lean of what stands taken from `stand` in props.ts, undone as the lens goes low). Before, the flare stood beside the top.
- The arrow guard now measures to the foot and to the leaned top, whichever is nearer.
- `boltOf` now answers through the whole life of a strike (7 frames) with `live` true; its `k` may be under 0.02 in the last frames. `Strike` has a new field `half` (half the side of the lit top, 0 for a junction).
- The blown ring: rim lit harder, the bank behind it darker; the beam's light reaches further round on the underside of the clouds (`dome2.under`).

Tests: c8s-sky has one new test, "draws a thin bolt that is full for a frame or two with a short afterglow, a small hot point, and tendrils that stay clear of the arrow". None removed.

## DARK to ARRIVAL deeper (ruling on r2-long)

STATED by the Builder: at 7638 it is still a page, not a dark room; about a quarter of the page's light by 7620, held to 7644.

Decision: two keys in `ROOM.keys`: 24 frames before ARRIVAL and ARRIVAL itself at 0.81, which leaves 0.25 of the room's lights. FORMED stays 0.62, because the dusk at 8000 is taken: so the room comes up a little while the boss forms (7644 to 7819). Said in the mail.

Test changed: c8s-roomlight "never brightens from DARK to a second after STAGE2, and stays between 0 and 1" is now "never brightens from DARK to ARRIVAL nor from FORMED to a second after STAGE2, is a quarter of the light from 24 frames before ARRIVAL, and stays between 0 and 1".

## The far lava plain and its rim (order: the file is the sky helper's from now)

STATED by the Builder: in the arena helper's frames the far plain is the brightest thing in the picture at 8258 and ends in a hard edge; in three views it cuts across the word above the health bar. Wanted: distance, darker and hazier toward the horizon; the rim as broken rock with depth, not a saw edge; the brightest thing is always the action; nothing of it in front of the bar or its word. Film only.

Decisions (all in `BEYOND.field` and `BEYOND.skirt`, src/arena/beyond.ts):
- The bed: thinner veins; their glow falls from 0.5 near the arena to 0.1 far out (1100 to 2600 px from the middle of the page); wide stretches of cooled crust keep 0.3 of the glow; the ground goes into a cold haze with distance (0.85 at the most).
- Behind the health bar and its word the far ground, the sky's own far ground and the plates give way to the even haze: a box of the picture (top 13 to 20 percent of its height, inside 22 to 29 percent of its width from each side). The bar is fixed to the screen, so the box is too.
- The plates: turned up to 1.3 radians either way (was 0.45), the farthest 0.45 the size, the heaved ones rolled and pitched, fewer heaved far out, so the rim is not a row of teeth. Their sides and undersides take the lava's light (a quarter of it in round one, all of it within 60 frames of STAGE2), so a plate has a lit face and a dark one.
- The rows: the Builder's "slam" and "beams-wide" are not in the camera helper's table at a8dca50c. There 8258 is 'slam-ring', 9250 'change-wide', 9398 'beams-side'. Drawn through those.
- MEASURED in the local join (camera a8dca50c, never pushed), 1920x1080, in the pixels this change touched: 99th percentile of luma 169 before and 85 after at 9250 (the rest of the frame 172), 161 and 85 at 9398 (rest 185). Share of the frame's brightest 1 percent of pixels that lies in the touched area at 9250: 26.4 percent before, 4.5 after.
- NOT in my join: the arena helper's lava floor and islands. What its plain looks like under my bed is UNKNOWN until the trees are joined.

Test: c8s-sky has one new test, "draws the far ground as distance: dimmer far out, cooled in stretches, gone into the haze behind the health bar, and no brighter in round one than after it". None changed or removed.

## Rulings of 6:18 and 6:32 AM MT (written 2026-11-30)

STATED by the Builder: Submit black at 7620 and 7638; the bolt cut by the frame edge at 8226, none in frame at 9108; a quarter to hold to about 7700 and then dusk (0.42) by FORMED; three depths of far ground with dim eruptions on SLAM, STAGE2, BEAMS3 and the fall; black slabs past the floor's edge and a black strip at the foot of the picture; embers and ash on the health bar; the page's chrome out by FORMED.

Decisions:
- Room: one new key, ARRIVAL + 56 at 0.81, so the quarter holds to 7700 and the room rises to 0.42 by FORMED (`ROOM.keys`, src/arena/roomlight.ts).
- Bolt and bar: the bolt's channel leans aside on screen so it never runs behind the health bar (`BEYOND.bolt.bar`: the bar's box on a 1920 by 1080 picture, how far clear, the least lean). The strike lists are reordered so the first thing the guards let through lies in the frame of the camera row on at that frame (camera head 661d4837). The lists go stale when a row changes: a strike chosen by what the lens sees needs the lens before the frame is drawn, which my file does not have.
- Afterglow: `lives` stays 7 (two frames full, five of afterglow), as ruled at 5:20. The 5:35 wording "one after-image frame" is not applied.
- Far ground: `BEYOND.far`: a low line of glow along the horizon and six dim eruptions round it on SLAM, STAGE2, BEAMS3 and FALL (rise 8 frames, last 110), both gone behind the bar's haze box; `field.line`: a low glow far out on the bed. The haze box is wider (`field.top`, `field.side`) so plates stay clear of the bar's ends.
- Plates: top faces take the dusk (`skirt.sky`), every face has a least light so none is pure black (`skirt.least`), and in the film they thin out and are gone in the lowest tenth to fifth of the picture (`skirt.foot`), so none stands as a dark bar across its foot.
- Merge: agent/c8s-arena 461a9d6f by one merge commit (its files as they are; mine kept; tests/k-film-cues.test.ts taken as theirs). The air's embers and ash are wrapped in the arena helper's `clearOfBar`.
- MEASURED in a local four way join (sky, camera 661d4837, boss 428cbb56, arena bb7f3a96; never pushed): with my dimming switched off (`dark: 0`) the Submit button is still black at 7620 and 7638. The black is the button's own face, not the room's light.

Test changed: c8s-sky "does not strike a pillar that has fallen or a corner gun a break has passed through, and still strikes a thing" is now "strikes the first thing of its list the guards let through: not within reach of the arrow, not a pillar that has fallen nor a corner gun a break has passed through, and still a thing". None removed.

Not done: the step row's orange highlights (they are the shell's accent material, which the room's light does not reach); sparks and a scorch where a strike lands; standing smoke columns on the far plain; strikes on stumps and plates; the page's chrome out of the picture by FORMED; the low lens cloud in rows 'power' and 'power-wide'.

## The word on the page's chrome and ruling on sheet r2-ruling618

Chrome (commit d5508053, `src/pages/step4/index.ts`, the camera helper's file, edited on the Builder's word as one commit that touches nothing else; the camera helper cherry-picks the same commit): in the film the header's shapes ride up the page by a smooth step from frame 7700 (`CUE.ARRIVAL + 56`) to 7813 (`CUE.FORMED - 6`) and are left out of the list until the press. `CHROME_OUT` is the named number. Twelve lines, not the two first mailed, because the ruling asks for a move between about 7700 and 7819. The two round discs at the right end of the bar at 9190 were the step row's buttons and are gone with it.

Strikes under a low lens: `lensOf(frame, view)` rebuilds the film's lens of the row that is on at a strike's first frame from the camera helper's `sceneShot`. `framed()` lets a bolt be drawn only where the thing stands inside `bolt.seen.x` and `bolt.seen.y` of the picture, clear of the boss's body and of the arrow, and where its channel, leant off the bar, leaves the picture by the top inside `bolt.seen.out` (one sixth to five sixths of the width, the Builder's x 320 to 1600 of 1920). It tries the directions in `bolt.seen.turns` for the channel and gives the first that passes; the channel no longer takes a direction by chance. After a strike's own list the things of `bolt.pool` are tried. Where a row is on and nothing passes, the first thing the guards let through takes the flash and no bolt is drawn. From above nothing changes.

Known wrong on this commit: at 9117 the drawn channel leaves by the top right corner though `framed()` passed it. Where the channel comes over the lens the place it leaves the picture is found by a straight line between two steps, which is too coarse there. To be mended by finding the crossing on the lens itself.

Tests: added c8s-sky "under a low lens of the film draws a bolt only on a thing that stands in the middle two thirds of the picture, under the health bar, and draws none where no thing does". Changed c8s-sky "strikes on the beats of the film only, each one thing that stands, clear of the arrow, of the body of the boss and of the health bar": a strike is expected to live only where no row is on (`lensOf` gives null). None removed.

Correction: the grey shards behind the bar's word at 7819 are not the plates of the far ground. With the plates switched off the same pale ground lies behind the bar.

## The Builder's ruling on sheet r2-chrome-strikes: the bolt, what it strikes, the lit deck

Bolt: the trunk's core is `bolt.core` 4.6, which is 7.7 px wide at half its brightness in a picture 1080 high, thinning to `bolt.taper` of that at the cloud; `bolt.forks` 3 branches that leave it between `bolt.forkFrom` of its way down; `bolt.glow` the halo. It is full for `bolt.full` 3 frames, drops to `bolt.after`, and strikes again at `bolt.again` (frame 5, half as strong), gone by `bolt.lives`. `land.lowLess` makes the bloom at the foot larger under a low lens. No sparks at the foot yet.

The way of a bolt is `channelOf()`, drawn from `bolt.seed` alone, so `framed()` reads the very path that is drawn: every piece of the trunk and of the branches that the picture holds must lie inside `bolt.seen.out` and off the bar. This replaces the mend planned for 9117.

What it strikes under a low lens: after a strike's own list, points on rings round the page's middle (`bolt.rings`: radius and height, the arena's rim and the horizon; `bolt.round` points on each), those nearest `bolt.aim` of the picture's width first, then `bolt.pool`. `bolt.blind` names the cues whose row holds no sky: flash only. `bolt.seen.deep`: nothing nearer or farther than the film's lens draws (its nearest 4 at the least, 1500 nearer than its aim, 2300 past it, which is the lens's 3000 less the reach of a channel). `bolt.seen.boss`: half width, measuring height and how far the top stands over the middle of the zone no bolt may stand in.

The deck: `deck.patch` (radius in deck px, strength) lights the cloud from inside round the top of the living bolt (`uBoltAt`).

Tests changed in c8s-sky: "draws a thin bolt..." is now "draws a bolt whose trunk is 6 to 10 px wide at its brightest and thins, with two to four branches, that is full for three frames and strikes again weaker two frames later, a hot point, and tendrils that stay clear of the arrow". "strikes the first thing of its list the guards let through..." now reads its strikes at ARMS and ARMS + 78, which are seen from above. None removed.

Not done on this commit: sparks at the foot; strikes moved to frames whose row shows sky; the far eruptions aimed into the rows slam-rear, change, beams and fall; the arena's newer head is not merged here.

`bolt.seen.boss` is now the body's zone [220, 260, 220] and `bolt.seen.legs` [340, 85] the wider, lower zone of the legs: on the join a bolt at FALL 9558 had its foot on the near leg (page 392, 495 of 1920 by 1080) with the body's zone alone.

## The cool rim and the plates from above

Rim (the Builder's order on the camera's sheet X): `ROOM.rim` in the one curve's file. A light without shadow, made in beyond.ts and switched on only while `roomRimNow()` is over 0 (frames 9165 to 9200 and 9325 to 9438, full from 9170 to 9195 and from 9330 to 9430). It stands low (`high`) and `side` radians round from the horizon the film's lens looks at, so it lights what stands up and hardly the floor. Outside those frames it is not in the scene at all. Decision: the side is counted from the lens of the row, not from one side of the page, so that every row has it as a rim.

Plates from above (the Builder's order on the arena's probe of 9063): `skirt.above` and `skirt.sinks`. Between 0.45 and 0.6 radians of the lens over its aim the plates sink and are then not drawn; the rows from 36 degrees up show the far ground only. With no row (the page's own lens) nothing changes.

Tests added: c8s-roomlight "gives a cool rim only in the run after the change and through the beams, none at 9150 and 9160, and none outside the film"; c8s-sky "sinks the plates of the far ground out of sight before the film looks from 36 degrees above". None changed, none removed.

## Ruling on sheet r2-bolt-sky (written 15:43Z)

Asked: bolts in the rows that show sky, one at most per row, flash only where a row holds no sky; a jagged trunk of 8 to 14 straight pieces with two to four forks, a white core 2 to 3 px wide at 1920 with a narrow blue-violet glow, uneven brightness, no ball at the foot; the foot far off behind the rim; 2 to 3 frames, dark 3 to 5, a weaker second strike of 1 to 2 frames on the same path, seeded; the sky lit near the bolt only; the fall mended; the finish sky.

Built in `src/arena/beyond.ts`:
- Under a low lens a bolt is now far lightning only. Its foot is one of `bolt.rings` (radii 1350, 1700, 2100 round the page's middle, 96 places each) at `bolt.under` (80 below the floor), so the far ground and the rim hide it. `channelOf` makes the trunk in the plane across the lens: `pieces` straight pieces of unequal length, each turned to the other side, a brightness for each joint, and `forks` short branches. The whole way comes from the strike's place in the list alone.
- `framed` now finds the top by the lens (out of the top of the picture, or under the bar's row when the foot is within `seen.room` of the bar) and passes a foot only when every sample of trunk and forks is inside `seen.out`, off the bar, outside the box that a drum round the boss (`seen.boss`) fills in the picture, and off the arrow's box. The two older boss zones (body and legs, scaled from one measured height) are gone.
- Time: `full 3`, dark on frames 3 to 6, `again [7, 0.5]`, `lives 9`. Every strike flashes again, not only a big one. The bolt's geometry is built on every frame it lives, also the dark ones, so the picture does not depend on which frame was drawn first.
- The sky: the whole-sky flash is cut to `deck.wide` (0.2) under a low lens and the cloud is lit by `deck.patch` round the bolt's top.
- The foot's ball: the flare under a low lens is `bolt.foot` (0.3 of the size, 0.4 of the strength).
- Strikes: STAGE2's second moved from 9117 to 9148 (the row "change" shows sky); added at the end of the list HIT1 8178, HIT2 8250, POWERUP 8747, SWEEP 8088. SLAM stays flash only (`blind`).
- `bolt.top` 0.1 to 0.24 because `bolt.colour` fell from [8, 8.5, 10] to [3.2, 3.4, 4.4]; the lit top from above keeps its strength.
- `land.lowLess` removed (not read any more).

Decisions:
- The boss guard is a drum of radius 200 and height 300 round `view.boss`, projected by the lens. MEASURED on the view of 9558: with 230 no foot passes in the free sky at the right, with 200 two do. At 9558 the boss has fallen to the left of its own middle, so the drum covers the right side too far and the left leg not fully; the strike of FALL is aimed to the right (`aim` has three shares) so it does not use the left.
- `seen.x` and `seen.out` widened to 0.12 to 0.88 and 0.08 to 0.92; the free sky at 9558 lies at 0.84 to 0.92 of the width.

Tests changed in `tests/c8s-sky.test.ts` (mine):
- "draws a bolt whose trunk is 6 to 10 px wide..." replaced by "draws a far bolt as lightning: 8 to 14 straight pieces...": pins pieces, unequal lengths, sharp turns, uneven light, 2 to 4 forks, core 2 to 3 px, the frames of the strike and that `channelOf` gives the same way twice.
- "strikes on the beats of the film only...": every strike flashes again at `again[1]` (was: only a big one); a far foot is checked to lie outside the page instead of off the bar's strip.
- "under a low lens of the film draws a bolt only on a thing that stands in the middle two thirds..." replaced by "...only as far lightning whose foot stands behind the arena...": the foot is on a ring, below the floor, inside `seen.x`; `live` is true exactly when a far foot was found.
- `bolt.aim` has five shares, read by the strike's place in the list: the strikes of 8178, 8747, 8868 and 9558 try the right of the picture first, those of 8088 and 8250 the left. MEASURED on a draw of 8088 with the right tried first: the bolt came down onto the top of the boss's near leg, so 8088 goes left, where the earlier draw showed it behind the left pillar.

## The finish sky and the core's width (written 15:59Z)

- MEASURED with the sky painted one marker colour on join 8c7fcf48 (share of the 1920 by 1080 picture that is sky above the horizon): 9670 0.0%, 9700 35.0%, 9740 40.8%, 9780 39.6%, 9820 45.3%, 9840 27.1%, 9870 41.5%, 9900 41.1%, 9930 13.5%. So the finish's own camera shows sky from about 9700 to 9900; no row is needed.
- Why it read as a brown murk: `deck.charge` took 0.8 of the sky's light away from ARMS to FIRE. Now 0.3.
- `wind` (new): from ARMS to FIRE the deck turns round the point above the arrow by `turn` radians (steady, held until the blown ring closes), the opening there grows from `open[0]` to `open[1]` and its lip and the cloud round it are lit by `lit` (blue-white); it uses the sky's turning that the power-up already had (`uTurn`, `uGold`), which now takes its colour and radius from whichever of the two is on. At FIRE the opening gives way to the blown ring over `go` frames. `flare`: for 3 frames from FIRE the cloud patch that a bolt lights is set over the arrow, wide and strong.
- The white core: MEASURED on the draws of e09b920b at 1920, the run of pixels with every channel at 235 or more across upright pieces of the trunk was 5 to 9 px (8747: 5, 8178: 6 to 9, 9558: 7 to 9). The ruling asks 2 to 3. `bolt.colour` fell from [3.2, 3.4, 4.4] to [1.8, 1.9, 2.4] so that the core clips to white over about 2.2 px; `bolt.top` 0.24 to 0.44 keeps the lit top from above.
- Test added: "winds the deck up from ARMS to FIRE...". None removed.

## Plates tied to the cut (the Builder's ruling on r2-rim-skirt, item 2; written 16:11Z)

- MEASURED by running the camera's lens over every frame at 5b464c57: with the old band (0.45 to 0.6 radians, 25.8 to 34.4 degrees) the lens moved inside the band in the rows "remember" (35.0 to 30.1), "turn" (30.0 to 31.9), "rise" (32.0 to 3.2), "roar" (28.0 to 26.1) and "change-run" (14.0 to 29.3), and was held inside it in "slam-button" 30, "change-dash" 30, "beams" 26 and "beams-side" 30. There the plates would have been seen sinking, or held part sunk.
- Now `skirt.above` is one number in degrees (29) and `platesOut(frame)` decides for the whole row from the lowest lens the row has (`min(a.el, b.el)`): at 29 or more the plates are not drawn, below they are drawn where they lie. Nothing sinks any more; `skirt.sinks` is removed.
- By that rule the plates are out in: eye, behind-arrow, strafe, strafe-pane, slam-button, hit2, crawl-near, face, remember, turn, shoulder, marks, among-hits, hit3, change-dash, beams-side, volley, volley-hits, down. In: helm, sweep, hit1, slam-rear, slam-ring, crawl, hold, rise, power, power-near, power-wide, facing, split, leg, roar, change, change-run, belly, beams, fall.
- Decision: "rise" starts at 32 degrees with the plates in (it comes down to 3 within 26 frames), "roar" (28 to 26) and "beams" (26) keep them, "change-run" keeps them up to its last frame at 29.3.
- Test changed: "sinks the plates of the far ground out of sight before the film looks from 36 degrees above" replaced by "leaves the plates of the far ground out of every row of the film that looks from 36 degrees above or more, keeps them in every row that comes down to 18 degrees or less, and changes them on a cut only".
- Drawn on join 8c7fcf48 both ways for "rise" (8708, 8718, 8728): with the plates in, flat grey plates lie past the rim at the top left of 8708 (the lens is at 32 degrees there); with the plates out for the whole row the rim stands bare against the far ground at 8718 and 8728 and the heaved plates behind the arrow are gone. Kept: in (the lowest lens of the row decides), because the row ends low and the next row "power" shows the same plates. The pair goes to the Builder to pick.

## After the ruling on the nine pictures (2026-11-30T16:33Z)

- The line above that says the lowest lens of the row decides is replaced: the Builder said yes to "once per row from the lens at the row's first frame". `platesOut(frame)` now reads `row.a.el` only. "rise" starts at 32 degrees, so it is drawn without plates for the whole row. "remember", "turn", "change-dash", "beams-side" stay out; "roar" (28), "beams" (26), "change-run" (14) stay in.
- Test changed: "leaves the plates of the far ground out of every row of the film that looks from 36 degrees above or more, keeps them in every row that comes down to 18 degrees or less, and changes them on a cut only" is renamed to "... that starts from 36 degrees above or more, keeps them in every row that starts at 18 degrees or less ..." and reads the first lens.
- Bolt, item 1: between the big turns the trunk now has small kinks (`bolt.kink`: a step 0.05 of the height long, standing aside by up to 0.02 of it; `bolt.most` 96 pieces drawn at the most). The first fork is a long one (`bolt.forkFar`: 0.4 of the height, leaving in the upper part). The core is hard: `bolt.core` 1.25 is its half width in px of a picture 1080 high, white inside, no falloff (`uHard`); tendrils from above keep the old soft law. `bolt.colour` [3, 3.1, 3.5].
- Test changed: the bolt test is renamed "... small kinks between the turns, one fork a third of the height long and one to three short ones that thin to nothing ..." and asks for the long fork, the kinks and the count of pieces; the core's width is now 2 * core.
- Bolt, item 2: the lit patch in the cloud is now placed where the lens sees the trunk against the dome (the dome is centred under the lens at height 0, so the old place was wrong for any lens above the floor), is drawn on the low scud as well, and has an edge shaped by the cloud. `deck.patch` [460, 0.85, 0.5, 0.25]. The cool light at the foot is NOT in: a point light at the foot was tried and taken out again. Drawn at 8747 on the join with strength 2.4 and reach 450, then 1800: no pixel under row 720 differs from the picture without it. With strength 6 and no limit: 1,212 px differ, by 17 levels at the most. The fight's materials do not take a point light of mine; why is not found. A directional light does show (the rim does), but it lights the arrow and the whole picture, so it waits for the Builder's word.
- Item 3: the opening over the arrow from ARMS to FIRE has its own edge law (`wind.lip`: hard edge, thin lip 3.2 strong; `wind.sky` 0.5); the power-up's gold opening keeps the old law through `pool.lip` and `pool.sky`, the same numbers as before.
- Item 4: `bolt.blind` now holds HIT2 as well as SLAM: the strike at 8250 is dropped.
- Lens blur on the bolt: not solved. The lens is a pass after the scene that blurs by the depth picture; the bolt writes no depth (it must stand behind rubble and in front of sky), so it is blurred as the sky behind it is. It can only be answered in the pass or by a lens with no opening in that row; neither is my file.

## The room through the power-up, the rim through the roar, the lip off the bar (2026-11-30T16:53Z)

- The Builder's mail: the room at 8747 to 8900 is grey dusk with a light floor. MEASURED on my join at acccfd71 (mean brightness of rows 700 to 1080): 8740 101.6, 8747 152.7, 8760 131.2, 8800 132.1, 8850 140.8, 8900 77.1. The cause is mine: the curve held 0.7 at POWERUP (0.349 of day), the shade over the floor is not drawn under a low lens, and the far strike at 8747 gave the room back 0.9 of its dark.
- Ruled and done: `ROOM.keys` go from 0.7 at POWERUP to 0.97 at POWERUP + 20, hold to ROUND2 and are at 0.74 at ROUND2 + 30. Under a low lens the room gets `deck.wide` (0.2) of a far bolt's stroke. A disc of gold light lies on the floor under the arrow in the low rows (`pool.low`: radius 320, strength 0.4, 3 over the floor).
- First draw with the curve alone: the far floor at 8760 fell only from (120, 114, 117) to (104, 95, 98) and the pillar from 131 to 96: 0.098 of day is still mid grey on the screen. From above the dark room's floor is darker than that because the shade lies on it as well. Decision: the power-up gets the shade it has from above as a share of the lights under a low lens: `ROOM.power` (keys as the curve's dip, takes 0.65 of the light that is left), `setRoomLow` tells the room how low the lens is. This is a second set of keys in my file, not a second room light: from above it does nothing. It is named first in the mail.
- Rim: by the Builder's word the rim is on from STAGE2 (two keys moved: 0 at STAGE2 - 5, 1 at STAGE2); it now runs through to STAGE2 + 87 without the gap at 9150 to 9165.
- Lip: `wind.clear` 40: the lip of the opening fades to nothing inside the health bar's box widened by 40 px and over 40 px more.
- Tests changed in tests/c8s-roomlight.test.ts: "never brightens from DARK to ARRIVAL nor from FORMED to a second after STAGE2 ..." is now "never brightens from DARK to ARRIVAL, from FORMED to ROUND2 nor from 30 frames after ROUND2 to a second after STAGE2, is dark through the power-up ..."; "gives a cool rim only in the run after the change and through the beams, none at 9150 and 9160, and none outside the film" is now "gives a cool rim from the roar at STAGE2 through the run after the change and through the beams, and none outside the film"; new: "gives the power-up its own shade under a low lens only ...".
- The power-up's own shade is taken out again. Drawn with it (takes 0.65 under a low lens): the far floor at 8760 went from (104, 95, 98) to (100, 90, 93) and the pillar from 96.2 to 95.7, so it did next to nothing. Cause, read in the arena's file: `src/arena/wounds/index.ts` holds the slabs' own dim at `Math.max(NIGHT, roomDimNow())` with NIGHT 0.12, so no slab goes under 0.12 of day, in the power-up or in the fully dark room. The curve at 0.97 gives 0.098, already under that floor. So there is ONE curve again; the new test for the shade is removed with it.

## The floor light split on today's heads, the band, the cloud at 8868 (2026-11-30T17:19Z)

- Correction: the note above names `NIGHT` in the arena's wounds file as what keeps the floor pale. That is wrong. `NIGHT` holds the broken pieces only; the floor takes the room's lights, which are at a tenth of day through the power-up. What keeps the floor pale is light that is not the room's.
- MEASURED on a local join of today's heads (sky 18185859, camera a07288ba, arena a79ebaa1, boss ed0379c4, acting 3563d967; d221ee83, never pushed). The lens at 8760 to 8850 is a new one and the old far left floor box holds the leg, flames and haze, so a floor box right of the feet is used: x 860 to 1210, y 800 to 915. At 8800: all on with the disc at full 166; acting's rise light off 141; that and the disc off 130; 9200 same box 85. The rest (130) is not split: read in the code only, it is the flame's own glow and lamp and the lava's light.
- The disc followed the old pool's slow rise (0.03 of full at 8760). It now comes within `pool.low[3]` (20) frames of POWERUP and goes with the pool. Its radius is cut from 320 to 200: at 320 it added 11 to the floor box 500 px from the feet on screen.
- The salmon band at the horizon is the sky's own warm band and cold horizon. `deck.hush` takes [0.75, 0.02] of it away at the horizon through the power-up, in step with the disc. 0.5 was tried first: the band at 8800 (x 1240 to 1330, rows 500 to 520) went from (178, 119, 96) to (132, 87, 71), a quarter on the screen, not a half, so 0.75.
- The cloud lit round a bolt's top was a flat white oval at 8868. `deck.lit`: the light now lies on puffs of cloud (a finer reading of the cloud's noise) with dark between and falls off with the distance from the top; the flare at FIRE keeps the unbroken light (`uFlared`), since that one was taken.
- The pair for the stretch after ROUND2 (not changed, the Builder chooses): 9020 and 9100 with the curve and with 0.9 held from ROUND2 + 30 to STAGE2; 9230 once, because the curve is 1.0 from STAGE2 + 60 either way.

## The bolt below the bar: its way, its core and the lens (2026-11-30T17:45Z)

- Ruling: the bolt at 8868 read as a soft line about 25 px wide that doubles back. Asked: a hard white core of 3 to 5 px with a narrow glow, one way with kinks under about 60 degrees, branches thinner than the trunk that end in the air, the core drawn after the lens blur.
- The way (`channelOf`): each piece of the trunk now runs downward at `bolt.bend` radians off straight down (0.28 to 0.44), most to the other side than the one before, so the largest turn is twice 0.44, about 50 degrees; the old law set each joint aside by up to 0.07 of the height whatever the piece's length, which gave turns of up to about 150 degrees on short pieces. The small kinks stand 0.004 of the height aside every 0.035 of it (0.02 every 0.05 before, which alone turned by up to 78 degrees). Forks sway by `forkSway` 0.3 a step (0.45), leave at 0.45 to 0.85 radians (0.6 to 1.1), are drawn at `forkThin` 0.5 of the trunk's width down to 0.15, core and glow alike, and a short fork leaves only where its end stays `forkEnd` 0.12 of the height above the foot.
- The core: `bolt.core` 2, a hard core 4 px wide in a picture 1080 high (1.25 before, by the earlier ruling of 2 to 3 px).
- The lens. Owner of the blur pass, read in the history of src/post/post.ts: commits 13eaf238, 8a04ad58, 80ec0199, all the engine's, none on any helper's branch, so it is not the camera helper's. No line of it is needed. The lens reads how far each pixel stands and leaves a pixel alone that stands where the lens is sharp, and it takes nothing from such a pixel into its neighbours. So the core is drawn twice more over itself without colour, after all else (`bolt.sharp`): once at its true distance, which marks in the picture's stencil where it is seen (bit 128, given back), and once on those pixels alone writing the distance at which the lens is sharp (`Lens.focus`, the shot's own). What stands in front of the bolt still hides it. Under no lens the two passes change no colour.
- Test changed in tests/c8s-sky.test.ts: "draws a far bolt as lightning: 8 to 14 straight pieces of unequal length with sharp turns and uneven light, small kinks between the turns, one fork a third of the height long and one to three short ones that thin to nothing, a white core 2 to 3 px wide with a narrow blue-violet glow, ..." is now "... pieces of unequal length that all run downward, with sharp turns of which none is over 60 degrees ..., all thinner than the trunk and ending in the air, a hard white core 3 to 5 px wide that marks itself sharp for the lens ...". The core's bounds went from 2 to 3 px to 3 to 5 px by the ruling; added: every piece of the fine way runs downward, no turn of the trunk, of the fine way or of a fork reaches 60 degrees, every fork ends more than a tenth of the height above the foot.
- The cloud round the bolt's top one step up: `deck.lit` [3.3, 0.48, 0.7, 0.06, 0.9, 1.6, 0.15, 0.6]. `bolt.seen.boss` [300, 420, 24] (200, 300 before): the drum that holds the boss on the lens is wider, since a far foot stood beside the raised leg at 8747.

## The sky answers the power-up (2026-11-30T18:05Z)

- Order after Brandon's word (the fight is a film to watch, the bar leaves, the power-up needs far more power round the arrow): above the arrow the deck is pulled into a ring and opens, a bolt with a hard core strikes within 300 px of him at each of three pulses, the cloud takes gold from below, the room is at its darkest between the pulses.
- The opening: it comes within `pool.come` (24) frames of POWERUP and its radius grows from `pool.open[0]` to `pool.open[1]` (1300 to 2600) by ROUND2. Its lip and the gold on the cloud are `pool.pulse[0]` (1.2) times stronger at a pulse and fall back with `pool.pulse[1]` seconds. First numbers (gold [1.5, 0.85, 0.2], lip [0.8, 0.4, 0.14, 2.4], sky 0.3) gave a flat pale gold sky and a clipped white band at 8800 and 8850; now gold [1.2, 0.66, 0.15], lip [0.8, 0.4, 0.09, 1.3], sky 0.05.
- The pulses: `pulses()` gives three frames as shares of POWERUP to ROUND2 (`pool.pulses` 0.22, 0.52, 0.82: frames 8774, 8810, 8846). STAND-INS: the acting helper is to mail the names of its exports; none had come and its head 0555976a has none. When they come `pulses()` reads them and `pool.pulses` goes.
- The near strikes: `strikes()` is `bolt.at` and then one strike beside the arrow at each pulse. A near strike's foot lies on the floor on a ring of 230 or 280 px round him (`bolt.near.ring`), the first of them that the lens shows, that is clear of the boss's body (`bolt.body`) and whose whole way down is clear of his drum (`bolt.near.him`: radius 120, height 300) and of the boss's drum. The bar's guard is off for a near strike: with it on every near trunk failed at the bar (the bar leaves the film's fight, camera 86c0e25f). With his drum at 150 the third pulse (lens row 'power-wide') found no free way between him and the boss and fell back to a far bolt 1,251 px away; at 120 all three stand at 230 or 280 px.
- The room takes `bolt.near.room` (0.7) of a near strike's flash under a low lens (a far one: `deck.wide`, 0.2). Between the pulses the curve is at 0.97, its darkest of the fight.
- The disc of gold light on the floor is taken out (`pool.low` and its mesh): by the ruling a light that is not seen is not kept, and on the pair at 8800 the pool could not be told by eye (107,912 px differ by more than 6, mean 6.7, in a box 1003 by 362). `deck.hush` stays and comes with `pool.come`.
- `deck.fill` [0.35, 1]: the lit cloud round a bolt's top adds less where the sky is already bright. At 8178 the hit's own flash and the lit cloud together clipped 15% of the real size tile to white (2% with the patch off).
- My branch now holds the camera's head 86c0e25f by merge (5c0a3b60): the test of the near strikes reads the lens rows in force, and the sky's branch had older rows in which the third pulse found no way.
- Test added in tests/c8s-sky.test.ts: "answers the power-up: three strikes beside the arrow at its pulses, each foot on the floor 150 to 300 px from him and off the boss, the opening over him growing and its gold stronger at a pulse; no disc of light on the floor". It places the arrow and the boss where the film has them at 8811 (310, 421 and 960, 548, read from the film on the join). No test removed.

## The sky answers the finishing blast; embers; who lights the floor at 8800 (2026-11-30T18:24Z)

- The camera's list (its mail): the sky is seen in the finish rows "behind" 9838 to 9863, "room" 9864 to 9929 and in about the first 10 frames of "rise" (from 9930); from about 9940 on every row looks straight down. So four of the five breaks (9937 to 10018) and everything after GONE are never seen in the sky.
- Where the sky is seen: the blown ring is drawn out along the beam's line into a tear (`blow.tear`: 4 times longer along the beam than across); the cloud banked along it takes blue-white light on its under-side (0.55 of `blow.rim`, reaching 2.2 bands out, on the cloud's own noise). The tear no longer closes after GONE (`blow.closes` is gone; the deck's turn is held too).
- Where it is not seen, by the lead's word, what the sky does to the ground. TRIED AND TAKEN OUT: a band of cold light over the floor at each break and a lane of cold light along the beam (an additive plane drawn over everything). On the stills at 9860, 9980 and 10060 it lay over the whole picture as pale blue haze and took the lava's orange away; it did not read as light. Also tried and taken out: embers pushed away from the beam's line and held low; under 6 px wide they were not seen from above at all. Nothing of either is in the file.
- Embers as flat discs at 9620 (the arena helper's switch test): `ember.most` 0.022 to 0.0055 of the picture's height (under 6 px at 1080); an ember held to that keeps the square root of its light, not the plain share.
- Who lights the floor at 8800, MEASURED on the local join by switching (floor box x 860 to 1210, y 800 to 915, mean luma): as it is 127.2; my whole sky object not drawn (dome, bed, veil, shadows, motes, bolt) 127.2; my room factor forced to 0.0001 wherever it is read 123.5. So what is mine gives at most 3.7 of the 127.
- The pulses: the acting helper's names are POWER_PULSES and powerPulse in src/cursor/act/aura.ts (its head 95491104). The lead's ruling of the same hour: the three frames go into the cue file at the ninth join and stay in one place of mine until then. They stay in `pool.pulses`; my branch does not hold the acting's file.
- Test added in tests/c8s-sky.test.ts: "answers the finishing blast: the blown ring is drawn out along the beam into a tear that stays open after GONE, the cloud banked along it is lit blue-white and no ember is drawn 6 px wide or wider". No test removed or changed.

## The lead's rulings on the power-up sheet (2026-11-30T18:29Z mail)

- Ruled: the yellow band out; the deck of before back and darker by about a third from POWERUP to ROUND2; a hole in the deck over the arrow that grows to about a fifth of the sky's width by the last pulse, its rim lit warm, the clouds round it in a slow turn; each strike lights the room 2 frames and fades over 4, with a cold flash on the floor, a hard rim on the arrow and the boss's plates and long shadows away from the strike; no patch of sky clips outside 40 px of the bolt.
- The band was the lip of an opening 1300 to 2600 px wide right over the arrow: a low lens never sees the deck over the arrow (its frame ends about 15 degrees over the horizon), so all it saw was the lip's far side, level across the sky.
- `pool.seen` (2080, about 16 degrees up; 3000 was tried first and gave a flat halo right on the arrow's tip): under a low lens the hole stands that far beyond the arrow on the lens's own line, which is where the picture has "over the arrow". `pool.open` [150, 430]: its radius at POWERUP and at the last pulse. `pool.rag`: a finer noise tears its edge; the first draw's edge was a clean ellipse. Through it the dark clear sky of the blown ring is seen. `pool.deep` 0.33: the deck's own colours are a third darker under a low lens through the power-up. `pool.reach` 1500 (3200), `pool.lip` [0.6, 0.5, 0.35, 2.2], `pool.sky` 0.1.
- `deck.most` 0.86 takes the place of `deck.fill`: the lit cloud beside a bolt never lifts the sky over 219 of 255. With `fill` the patch at 8775 was still blown out white.

## After the pair for the hole (18:49Z): the lip, the turn, and what a near strike does to the room

- The lip's glow was cut along a straight edge: my old guard that kept the lip clear of the health bar. Off when the hole is the power-up's (the bar is out of the film's fight).
- The hole: `pool.open` [150, 340] (was 430; about a fifth of the picture's width at 8840), its inside the dark of the blown sky (`pool.sky` 0.015), its edge sharp and ragged (`pool.lip` [0.84, 0.5, 0.22, 2.2]), the glow on the cloud side only and broken by the cloud's own shape, held under `pool.most` 1.6 so the gold does not clip to white.
- The turn: `pool.turn` 4.2 radians at full power (was 1.3): the deck is wound round the hole and its streaks are seen on a still.
- A near strike (ruling 3): `bolt.near.lit` [2, 4]: full for 2 frames, then down to nothing over 4, no second flicker. `bolt.near.room` 0.9. `bolt.near.rim` 9 and `high` 0.12: my one cool light, from the strike's foot toward the arrow, low. `bolt.near.own` 40: the arrow throws a shadow too.
- The stroke's light on the cloud cells is now held under `deck.most` (0.8, was 0.86) like the patch.
- Tried and measured by switching at 8774: the cool light at strength 3 from 0.5 radians up lit the floor (box 134.9 to 164.3) and hardly the arrow (139.2 to 142.8) or the boss's legs (77.4 to 79.0). Lower and stronger tried next.
- The shadows from a near strike are drawn under a low lens (seen with the depth test off in a scratch copy) but read as a short grey wedge, not as long shadows: below the bar, said in the mail.
- The acting helper's names for the column: `powerFoot()` and `powerHigh(frame)` in src/boss/finish/acting.ts, not pushed yet; the column is a card about 480 px high at the most, so it does not reach the deck. A shaft from its top into the hole would be mine: not built.
- Lower and stronger (`rim` 9, `high` 0.12) is what is kept; `deck.most` 0.7 so the bolt's own halo over a lit cloud stays under 235. MEASURED on 8775, 8811, 8847: sky px (rows 0 to 450) at luma 235 or more and blue 200 or more that lie more than 40 px from the bolt (the bolt = what of them is thinner than 15 px): 0, 0, 0. The gold lip still has px at 235 or more that are yellow, not white (8847: 7,100).
- Test added in tests/c8s-sky.test.ts: "a strike beside the arrow lights the room in full for 2 frames, then fades to nothing over 4, with no second flicker while its bolt still stands". None changed or removed.
- The lead's word (19:04Z): the boss helper has typed the shaft's two numbers (`BEYOND.veil.shaft` lift 0.8 and its colour [1.5, 1.1, 0.75]) into its own file until the join. I do not change those two numbers, nor the names `roomShaftNow` and `roomDimNow`, without a word to the boss helper and to the lead.
- The arena helper asked who owns the warm light the pulses throw on the room: I do (answered). Not built yet.

## Ruling 4, the sky during the finishing blast (19:11Z), first build

- MEASURED by a scratch print in the join: the beam's line runs from the arrow (568, 682) to (960, 650) on the page, and in the rows "behind" and "room" the lens stands beside the beam and looks across it. A rent straight over the beam is over the lens and out of the picture; the wide ring of before filled the whole seen sky with its dark inside, which read flat.
- So the rent is narrow and long (`blow.wide` 340, was 2500; `blow.band` 170, was 420; `blow.tear` [36, 0.9, 2.2]) and is laid parallel to the beam on the far side of it from the lens, `blow.seen` 2300 px of the deck from the eye, so that it crosses the low sky the lens sees. Only when blown; the live site has no blown sky.
- `blow.rag` [520, 1.8]: a finer tooth on its lip. `blow.far` [4, 0.3, 1.2]: blue-white light low in the sky toward the beam's far end, on open sky and cloud edges.
- The rent stays on the far side of the beam from whatever lens looks; if a later lens crosses the beam's line it changes sides. Said in the mail.
- Test added: "the tear along the beam is a long narrow rent laid where a lens beside the beam sees it, with a ragged lip and a light from the beam's far end". None changed or removed.

## The pulses' warm light on the room, and the bolt at 8747 (19:32Z)

- The arena helper asked who owns the warm light the pulses throw on the room; I do. `pool.lamp` { high 0.7, strong [0.4, 3] }: one warm light (the pool's colour) from the arrow's side toward the boss, low lenses only, through the power-up; it comes and goes with the opening and is `1 + 3 * pulse` at a pulse (the pulse dies as the gold on the cloud does).
- Tried first as a point lamp at the arrow: MEASURED no change on the floor (box 94.4 to 94.5 at 8820; 97.5 at 20 times the strength), so the room's materials take almost nothing from a point lamp of mine. As a light from a side they do. MEASURED with strong [1.2, 1.2] (floor box, mean luma): 8820 94.4 to 119.3, 8850 100.1 to 115.6. With the kept [0.4, 3]: 8800 134.7, 8850 108.9 (j4 set; 8800 was 127.2 at 56a26f05).
- This is over the lead's aim of at most 105 in the floor box at 8800 and 8850; the two wishes pull against each other (said in the mail).
- 8747: the bolt at POWERUP alone has `taper` [1.5, 0.5] (its trunk's width at the cloud and at the tip as shares of `wide`) and `tail` 0.5 (the share of its long fork that is drawn). The way itself (`channelOf`) is not changed, so the bolt test stays as it is. MEASURED on the still: px at luma 245 or more across the trunk, by row from the top: 8, 8, 11, 10, 10, 6, 4 (the halo's brightest px are in the count).
- Test added: "the pulses throw a warm light on the room from the arrow's side, stronger at a pulse than between; the bolt at POWERUP is thinner toward its tip and its long fork drawn half as long". None changed or removed.
- Seen at 8868 with the hole in the deck: the bolt at ROUND2 now crosses the hole's dark inside. The lead took 8868 before the hole was there. Said in the mail.

## The strike lights one place (19:46Z)

- `bolt.near.splash` [640, 0.1, 2]: a cold light on the floor round a near strike's foot (radius, strength, height over the floor), additive, hidden by what stands in front; `bolt.near.room` 0.9 to 0.55, so the whole room takes less and the foot's place more. Tried at strength 0.3: MEASURED 7.13% of the lower half of 8847 at luma 250 or more (0.21% before): the floor clipped white. At 0.1: 0.6%. Floor box at 8847: 138.1 before, 138.3 after; 8775: 165.5 to 152.3 (the box lies away from that strike's foot).
- Test changed in tests/c8s-sky.test.ts (my own, added this hour): "a strike beside the arrow lights the room in full for 2 frames, ..." now ends "..., and lights the floor round its foot more than the rest of the room" and asks for `near.room` under 0.7 and a splash wider than the ring of feet.
- The acting helper pushed 0614bc73 (no fling in the film; the column upright) with `powerFoot()` and `powerHigh(frame)`. Seen in my scratch join (cd0c3ec9, never pushed): the licks stand upright over the arrow and rise into the hole at 8811, 8820, 8840, 8847. The hole stays on the lens's line over the arrow's place of the view; the names are read at the join, since acting.ts with those names is not on my branch.

## The foot at 8868 answers (19:59Z)

- `bolt.at` ROUND2 entry: `answer` [820, 0.4, 2, -30]: a cold burst of light where that strike's foot goes down behind the rim (width as px of a picture `ref` high, strength, frames, height over the floor), tested against depth so the heaved plates in front hide it. Only this strike has one. First try [520, 1.3, 2, 30] read as a hard white disc sitting on the rim; taken wider, weaker and lower.
- MEASURED on the join with acting 0614bc73, box x 250-650, y 300-640 of 8868: px at luma 250 or more 1488 before, 4395 after (8869: 4441; 8870: 1453); mean luma 88.8 to 117.4.
- By eye: a round soft white glow behind the plate at the bolt's foot for 2 frames; the lowest piece of the trunk is lost in it. It reads as a ball of white fog, not as a thing struck.
- Test added in tests/c8s-sky.test.ts: "the strike at ROUND2 is answered where its foot goes down: a cold burst behind the rim for 2 frames, hidden by what stands in front of it".
- 8747 core, measured again on K/j6-f8747.png: the widths in the file are 6 px across at the cloud and 2 px at the tip (core 2 x taper 1.5 and 0.5, both sides). Horizontal runs of px at 254 or more down the trunk, every 30 rows: 3, 7, 6, 5, 8, 6, 2, 5, 1, 4. A run across a leaning piece is longer than the piece is wide.
- The pale curved band in the stills of the join comes in with acting 0614bc73 (MEASURED by switching my file back to a07d2860: band still there at 8820; absent on acting 95491104). Not mine; the acting helper and the lead are told.

## The beam's far end lights the deck from behind (20:18Z)

- Ruling 4, second half. Found by a test with the old light made 25 times as strong: the far end of the beam is in the frame only in the row "behind" (upper left of 9850); in "room" and "rise" it lies out of the frame to the left, so a light round that direction alone cannot be seen there.
- `blow.far` is now [2, 0.34, 2.4, 0.55, 260, 0.14, 1.5]: the light round the far end is wider and stronger and thick cloud stands darker before it; and each cloud is read a second time 260 px of the deck toward the far end: where it is thinner there, that side of the cloud is lit blue-white, in every lens. `blow.lit` [4, 30]: on within 4 frames of FIRE, out over 30 frames after GONE (before, the far light stayed on for the rest of the film).
- Tried and removed: a light on the deck by its distance from a point 2400 px along the beam. It lit the whole deck at 9900 pale and flat.
- MEASURED on the join with acting 0614bc73 (mean luma, standard deviation): 9850 rows 0-300: 93.8, 38.6 before; 134.7, 56.0 after. 9900 rows 0-360: 68.3, 38.7 to 83.6, 47.7. 9900 box x 960-1920, y 150-420: 53.7, 18.3 to 62.4, 28.5. 10400 (from above, no sky): 0 px differ.
- By eye: at 9900 and 9920 pale wisps lie across the deck where before it was plain dark; at 9850 the sky is brighter all over and the dark wedge of cloud of the "before" is weaker; on the right of 9850 the lit sides are small flecks.
- Test added in tests/c8s-sky.test.ts: "the beam's far end lights the deck from behind: thick cloud darker before it, the side of each cloud that faces it lit, on from FIRE within a few frames and out after GONE".
- Lead's rulings (r15): shaft into the hole left out; 8178 doubling goes to the camera helper; 8747 core kept; 8868 foot: to become a hard short flash on the floor instead of fog.

## 8868: the foot answers with a hard flash (way A, the lead's ruling) (20:33Z)

- The soft burst is out. `answer` on the ROUND2 strike is now [460, 0.5, 2, -25] and has its own material: a white core lying flat with a hard edge, a thin ring round it and thin rays of unequal length fanning up, shape in `bolt.struck` [4, 0.22, 0.4, 13, 0.11]. Tested against depth: the plate in front hides its left part. 2 frames (8868, 8869), nothing at 8870.
- First shape (9 thick rays, core 0.3) read as a sun sign; rays made thinner, tapered, more and of unequal length.
- Test changed in tests/c8s-sky.test.ts (my own, added this hour): "the strike at ROUND2 is answered where its foot goes down: a cold burst behind the rim for 2 frames, hidden by what stands in front of it" is now "...: a hard flash for 2 frames, a flat white core with a ring and thin rays, hidden by what stands in front of it" and asks for the shape's numbers and that the soft flare's material is not used.
- The far light, the lead's limit (a): `blow.far` gets two more numbers [0.04, 0.5]: the light on the sides of the clouds is only given toward the far end (by the cosine of the angle from that way). MEASURED at 9900, mean luma of the sky's thirds (x thirds, y 150-420), before 661cd062 / at 661cd062 / now: left 82.8 / 123.3 / 123.2; middle 64.7 / 71.9 / 67.9; right 54.2 / 64.0 / 54.2. Limit (b), the dark wedge at 9850 (box x 1100-1900, y 130-330): 71.8 / 100.1 / 98.6: NOT back yet.
- Scratch join moved to acting 7d60b5fe (9f63867e, never pushed). The pale band is gone at 8820 and 8847 on it.

## The long shadows grow in after the join (20:35Z)

- The lead's order from the wiring helper's measures: `ROOM.tall` 0.4 came on in one step at DARK (7506), and the site hands the live page to the film at 7507, so the bulbs jumped at the join.
- `ROOM.tallIn` [2, 30] and `roomTall(frame)` in src/arena/roomlight.ts: nothing until 2 frames after DARK (7508), eased up to 0.4 over 30 frames (full at 7538), held to the scene's last frame, nothing after it. Every shutter sample of 7507 is drawn with 0.
- MEASURED on stills of my branch (before 249aa2e9, after this commit), bulb 4, box of 80 px round (1568, 97) on the 1920 frame, mean R, G, B: before 7505 186.5, 122.7, 89.3; 7506 193.2, 126.2, 90.9; 7507 193.2, 126.2, 90.9. After: 7505 186.5, 122.7, 89.3; 7506 186.4, 122.7, 89.3; 7507 186.4, 122.7, 89.3; 7508 186.4, 122.7, 89.2; 7523 185.3, 121.6, 88.4; 7540 173.0, 113.6, 83.4.
- 7505 and 7540: 0 px differ before to after, so by 7540 the still things' shadows stand as they did (the old note that a moving value would leave them behind did not show at 7540). px that differ by more than 8 between 7505 and 7506: 24022 before, 5607 after (the tick of the box is in those).
- Test added in tests/c8s-roomlight.test.ts: "draws the frame at which the site hands the live page to the film, one after DARK, with what lights the bulbs two frames before it: no longer shadows, the room's light within a thousandth; the long shadows grow in after it over about 30 frames and stay". A unit test cannot draw, so it holds what my file gives the bulbs (the shadow height, the room's light, the key's and the fill's colour) at 7507 to 7505; the bulb means themselves are the measure above.

## The far light's two limits (20:48Z)

- The lead's limits: (a) the light falls off with distance from the beam's far end, strongest in the left third, nothing right of the middle; (b) at 9850 the dark wedge of cloud behind the white ball is what it was before; if they fight, (b).
- `blow.far` gets a tenth number, 0: how much of the side light the body of a thick cloud keeps. The side light now sits on the thin edge of a cloud only and not on the low scud. `blow.far[0]` (how narrow the light stands round the far end's way) 2 to 6.
- They did fight. MEASURED on the scratch join (my working tree + acting 7d60b5fe), mean luma, before the far light (4923634d) / at 661cd062 / far[0] 2 / far[0] 4 / far[0] 6: wedge at 9850 (x 1100-1900, y 130-330) 71.8 / 100.1 / 96.8 / 77.3 / 72.2. Sky at 9850, rows 0-300: left third 112.7 / 157.5 / 154.9 / 151.6 / 148.4; right half 75.2 / - / 102.8 / 82.4 / 75.6. 9900 (y 150-420): left third 82.8 / 123.3 / 120.8 / 90.7 / 80.7; middle 64.7 / 71.9 / 68.1 / 65.2 / 65.1; right 54.2 / 64.0 / 54.2 / 54.2 / 54.2.
- Decision: far[0] 6, by (b). What it costs: at 9900 (row "room", the far end out of the frame to the left) the sky is as it was before the far light; the light is seen in row "behind" only.
- Test changed in tests/c8s-sky.test.ts (my own): "the beam's far end lights the deck from behind: ..." has a longer name (ends "; narrow round the far end's way, and the body of a thick cloud and the low scud keep none of the side light") and asks for the ten numbers, far[0] at least 6, far[9] at most 0.2 and the rim term in the shader.

## Scratch join on acting a9a26db9 (20:58Z)

- Scratch join d2a59653 (sky 8756b22e + acting a9a26db9, never pushed). 9850 on it: 0 px differ from the draw on acting 7d60b5fe.
- 8847 on it: a thin pale line across the whole width at row 103 of 1080 (MEASURED: row 103 over the mean of rows 98 and 108, by eighths of the width, 9.0 to 51.9; on my branch alone -2.6 to 0.9). It comes with the acting head; told the acting helper the frame. Not at 8820 or 8868.
- The pale upright slab seen at 8868 on 7d60b5fe is gone on a9a26db9.

## The rays at the foot of 8868 made ragged (20:59Z)

- My own judgment on sheet r18: the 13 even rays read as a drawn sign. `bolt.struck` gets two more numbers [0.35, 0.3]: the share of the rays left out, and how far a ray stands off its even place. On the still of 8868 (scratch join d2a59653 + this file): six rays of unequal length, more of them to the left. The core, the ring, the 2 frames and the depth test are as ruled (way A).
- Test changed in tests/c8s-sky.test.ts (my own): "the strike at ROUND2 is answered where its foot goes down: ..." now says "a ragged fan of thin rays" and asks for the two new numbers.

## Trial: the storm breaks from GONE (22:43Z, not pushed until the lead has seen its sheet)

- The lead's trial: from GONE the room's light comes back toward day over about 2 s, so the end is near references/approved-002/finish-button-left.png. One number for the length.
- `ROOM_CLEARS` 120 (frames) in src/arena/roomlight.ts. `roomLight` after GONE is what the keys give at GONE times the square of what an even easing over those frames leaves: a quarter of the dusk is left at the middle (10106), none from 10166 to the scene's end. Up to GONE the keys are as they were (they ease from the last break toward 0.96 at the WALK); the keys after the WALK are gone.
- First try held the dusk at 1 to GONE: frame 10045 then differed from before in 1,153,143 px, because the old curve was already easing between the last break and the WALK. Mended; MEASURED 10045: 0 px differ. 10046 (GONE, whose shutter runs past it): 52,988 px, largest step 10.
- Drawn on the wreck helper's head d4e440ec with this file's change typed into its (older) copy of roomlight.ts, never committed there, since my branch does not hold the wreck's floor and the arena, wreck and boss branches do not merge into mine without conflicts (beyond.ts, roomlight.ts, both tests among them).
- MEASURED, whole frame mean luma before / trial: 10069 66.2 / 70.2; 10106 62.9 / 87.0; 10166 69.6 / 104.3; 10250 80.0 / 108.4; the approved picture 156.1. Share of px over 180 luma: approved 0.48; 10250 before 0.028, trial 0.114.
- The button, mean luma of its orange px before / trial: 10069 69.1 / 58.9; 10106 91.6 / 85.0; 10166 112.3 / 113.8; 10250 150.3 / 128.8. It gets DARKER as the room clears: its lift is in the boss helper's src/boss/look1/dread.ts (`TALL.shaft.lift * (1 / roomDimNow() - 1) * roomShaftNow()`, nothing left at day, and `TALL.dark`, `TALL.day` hold it down by day). Warm px elsewhere brighter than the button: 518,638 at 10069, 82,482 at 10250.
- What stays dark is painted dark, not unlit: the bed round the button (the boss helper's `CRATER.soot`, `CRATER.pit` in dread.ts, the wreck's bed), the far ground, the lava's own glow.
- Test changed in tests/c8s-roomlight.test.ts (my own): "holds the dusk through the WALK, where the shaft opens on the button" is now "breaks the storm from GONE: up to GONE the curve as it was (easing from the last break toward 0.96 at the WALK), three quarters of the way back to day at the middle of ROOM_CLEARS frames, day at their end and to the scene's end, falling all the way; the shaft still opens on the button".

## The trial is kept; one value for the others (23:02Z)

- The lead's ruling on sheet r20: the trial is kept and pushed, `ROOM_CLEARS` 120 stands for now. The button's own light goes to the boss helper, the dark bed and the lava's light after GONE to the wreck and arena helpers.
- For them, one exported value in src/arena/roomlight.ts: `roomDay(frame)` and `roomDayNow()`, 0 to 1, how far the day is back: 0 up to GONE (10046), 0.75 at 10106, 1 from 10166 to the scene's end; `roomDayNow()` is 0 whenever no frame of the real film of this scene is being drawn, so the live page reads nothing of it.
- Test added in tests/c8s-roomlight.test.ts: "says how far the day is back, 0 to 1, for the other parts: ...".

## What holds the frame dark after GONE, one layer off at a time (23:21Z)

- Drawn on the wreck head d4e440ec with the trial typed in and scratch switches (never committed) that hide one group of the scene for a draw. With no switch thrown the draw is 0 px different from the trial's still.
- MEASURED at 10250, the room's own light as the engine holds it: room.light 1.000, env 1.000, beam 1.000. The room is at full day; what is dark is drawn dark.
- MEASURED at 10250, mean luma, whole frame and thirds left / middle / right. Nothing off: 108.4; 132.0 / 100.9 / 92.3. The wreck's wounds group ('arena-wounds') off: 120.5; 146.5 / 118.4 / 96.8. The arena's lava group ('arena-lava') off: 116.6; 146.6 / 105.4 / 97.9. Both off: 162.4; 190.8 / 172.0 / 124.3. The pale slabs (the ground and its 'bodies') off: 97.9; 102.0 / 99.2 / 92.4. The quake's group off: 186 px differ. The arena's finish group off: 17,014 px differ, 108.2. My whole sky group off: 98.0; 119.5 / 85.2 / 89.4, and the cone alone off: 98.1; 119.7 / 85.2 / 89.5, so of my layers only the cone is seen there and it adds light. The approved picture: 156.1; 171.1 / 142.9 / 154.3.
- With the wounds and the lava groups both off, 10250 is a pale floor with one dark furrow and the button in it.
- The cone, MEASURED as on minus off, mean luma: 10166 whole 4.9 (thirds 6.0 / 7.5 / 1.3), 10250 whole 10.2 (12.2 / 15.7 / 2.8), most in the 120 px cell at x 960, y 480 (29.8 and 55.4). It is a band from the upper left corner down to the button that lays a pale warm haze over what is dark under it.
- Whole frame means of the trial: 10106 87.0; 10166 104.3; 10200 106.0; 10250 108.4.

## The two groups hidden for the 162.4 measure, by name (23:51Z)

- The lead asked for every layer switched off, with file and owner, since the wreck helper measured only 1.4 of mean with its own layers off on b2eaef4b.
- Two groups of the scene, hidden whole (visible = false at the draw, after every part had posed), on d4e440ec at 1920 x 1080, frame 10250. (1) The group named 'arena-wounds', the root that `makeFilmWounds` returns in src/arena/wounds/index.ts; at 10250 it holds nine child groups 'wounds-slab-0' to 'wounds-slab-8' with 7 to 19 children each. (2) The group named 'arena-lava', the root that `makeLava` returns in src/arena/lava/index.ts; at 10250 it holds 26 children: 22 meshes without a name, two instanced meshes (19 and 6270 instances), the group 'arena-fire-lying' and the group 'arena-lava-standing' (33 children).
- Owners, MEASURED by git log only: src/arena/wounds has 24 commits off main on the arena branch and 31 on the wreck branch, 8 of them on the wreck branch alone; src/arena/lava has the same 39 on both, none on the wreck branch alone. In r21 I called the first group "the wreck helper's": that was read off commit subjects and is not shown. UNKNOWN which helper owns which child of 'arena-wounds'.
- The two do not add: wounds alone off +12.1, lava alone off +8.2, both off +54.0, since each still covers the floor where the other is hidden. The soot star round the button stays with both off, so it is in neither group.

## Tenth join: the strike at ROUND2 keeps its flash and draws no bolt (2026-12-01T01:18Z)

Order from the lead: on the tenth join (origin agent/c8-block-3 8dfa47da) the test "strikes on the beats of the film only, ..." fails at line 73 with [1, 3, true, 0] against [1, 3, false, 0]; mend the bolt, not the test.

MEASURED on the join (`npx vitest run tests/c8s-sky.test.ts`: 1 failed, 19 passed): bolt 3 of `bolt.at`, the strike at ROUND2, film frame 8868, row 'split'. That line reads the strike under a view whose boss and arrow stand at (-5000, -5000). On my head the 'split' row was at [653, 412], az -152, el 2, fov 72: the boss of that view lies behind the lens, `framed` gives up where it cannot place the boss, no far foot passes, the bolt is not live. On the join the camera's row is at [500, 480], az -120, el 8, fov 56: that boss lies before the lens, off to the side, a far foot passes, the bolt is live. A lens stands at 8868 on both heads.

Decision: 'ROUND2' is added to `bolt.blind`, the cues that keep the flash only under a low lens. The strike still falls on the beat, lights the room and the top of the thing it strikes (on the join, with the film's places, the corner gun at 82, 987); no bolt is drawn in the sky at 8868 and so no hard flash at its foot (`answer`, `struck`: the numbers and the drawing stay in the file, unused under a low lens). No test is changed. One word undoes it: take 'ROUND2' out of `blind`.

What it costs: the bolt at 8868 and its foot (sheets r15 to r19) are no longer in the film.

MEASURED on drawn pictures of the join as it stood (1920 by 1080, with the film's places: boss from bossAt, figure from fightAt): the bolt's seen end to the nearest drawn part of the fighting figure is about 207 px at 8869, 80 px at 8929 and about 100 px at 9259. So the rule's 60 px held at those three as drawn. My first mail to the lead said the 8868 bolt ran through the figure's box and that 8928 and 9258 passed 28 and 10 px from it: that was a box I reckoned (a drum of 45 px round his middle), wider than the figure as drawn at its corners; the drawn measures above replace it.

Not done, said to the lead: in round two the guard "clear of the arrow" reads the pointer of the view (392, 451 at 8868) and not the fighting figure (310, 481) that the join's lens follows, so the clearances above are measured, not kept by a guard. A guard on the figure was written and tried on the join (a drum of 60 px, 75 px over his middle, 60 px round its box): it takes the bolt at 9258 away and moves the one at 8928, though both are clear as drawn, so it is not committed; it lies in /tmp/sess/fig.patch.

## The hoop at 8862: the power-up opening is a break in the cloud and no ring (2026-12-01T01:57Z)

Order from the lead: on the preview helper's probe sheet of the tenth join, at film frame 8862, a dark oval hoop floats in the sky at the top left and reads as a fault; if it is mine, mend it so that it reads as a break in the cloud and not as a ring, or keep it out of the frame; a sheet before the push.

It is mine: the hole opened in the cloud deck at the power-up, under the low lens. It had one even edge, flat dark inside and one closed gold line round it.

Decision: mended, not kept out of frame, since the lens of the join shows that part of the sky from 8780 to 8869. In `BEYOND.pool`, behind the low-lens switch only: `rag` is now two noises (1300 px by 0.8 of the radius and 380 px by 0.35) where it was one (900 by 0.45); `soft` 0.4 is the share of the radius inside which it is fully open (it was the lip's 0.84); `veil` leaves cloud across the opening; `glow` breaks the gold into patches and lets it fall off slower. Views from above and the live site do not read these lines.

MEASURED on the join 8dfa47da, before against after, 1920 by 1080, px that differ by more than 2 in any channel, box, mean before to after: 8780: 167,707 px, x 0..872, y 0..278, 115.0 to 115.8. 8820: 232,773 px, x 0..1055, y 0..346, 105.5 to 107.2. 8862: 280,902 px, x 0..1089, y 0..411, 99.8 to 102.0. 8869: 297,601 px, x 0..1366, y 0..588, 90.7 to 93.2. Sheet r24.

What it costs, said to the lead: the gold hoop over the flame at 8780 and 8820 is gone too and the opening there is hard to make out; the gold patch beside the rent at 8862 and 8869 is the brightest thing in the sky.

Test added to tests/c8s-sky.test.ts: "the power-up opening under a low lens is a break in the cloud and no ring: ...". No test changed or removed.

## The guard on the fighting figure: tried, not committed (2026-12-01T01:57Z)

Order from the lead: set the guard on the fighting figure of round two and not on the pointer, with a tight shape taken from the figure as drawn, 60 px kept; show 8868, 8928 and 9258 measured both ways before committing; where they disagree the drawn picture decides and the shape is still too wide.

Tried on the join only (kept as /tmp/sess/fig5.py and fig5.patch, not in the tree): the figure part by part from the fight's pose at that frame (body by the corners of its outline, each arm from the body to its glove, each leg from the body to its shoe), read at every frame the bolt is drawn in with that frame's lens.

MEASURED, guard against drawn picture: 8868: 1 px against 69 px. 8929: 58 px (52 at 8928) against 80 px. 9259: 99 px (91 at 9260) against 102 px. Sheet r23.

Why they differ: the guard reads the bolt down to its foot, 80 px under the floor's height; the picture hides that end behind a heap (8868) or the far ground's line (8929). The guard does not know what stands between the lens and the bolt. Smaller differences: a film frame is the mean of the shutter's open half frame and the guard reads whole frames (the drawn fist at 8868 stands about 35 px above the guard's glove); the guard's tip is 12 px outside the drawn tip at 8929; bowed elbows and knees stand up to about 25 px outside the straight shapes.

Decision: not committed. By the lead's rule it does not pass at 8868 and 8928. With 'ROUND2' blind it would change one bolt (8928, moved 119 px) that the picture did not ask for. The lead's word on strict or true to the picture is awaited.

## The gold on the cloud held under the flame and the white body (2026-12-01T02:05Z)

Ruling of the lead on sheet r24: the mend is right, the veil stays; the gold-lit cloud at 8862 and 8869 must stay darker than the flame column and than his white body, and if it is not, the glow is lowered, not the veil.

MEASURED on the join 8dfa47da with the mend of 5bb031ee typed in, 1920 by 1080, mean luma (python3 /tmp/sess/meas.py): at 8862 the brightest 160 by 100 window of the cloud was 211.7 (as the join stood 175.0) against the flame column's mean of 189.3 (x 620..780, y 20..440; its own brightest window 215.8) and the body's 241.6. Brighter than the flame column's mean, so it did not pass. At 8869 198.0 against the body's 245.2.

Decision: a fifth number in `BEYOND.pool.glow`, 0.45, the share of the lip's strength that the patches of gold take under the low lens. MEASURED with it: 8862 cloud 168.4 against flame column 187.3 (brightest window 213.4) and body 241.6; 8869 cloud 167.2 against body 245.2 (no flame column in that frame; the fire at the lower right 202.0).

The added test of the opening now also holds `glow` to five numbers and the fifth to 0.5 or less, and its name says so. No other test changed.

## The guard on the fighting figure committed, and no bolt ends in the air (2026-12-01T02:52Z)

Ruling of the lead on sheet r23: the guard is right in purpose and is committed, read above floor height; and no bolt ends in the air: it tapers out over its last 40 px or lands on the floor beside or behind him with a flash.

The guard. `figureAt(frame)` gives the fighting figure as he is drawn: five parts (the body by its outline, each arm from the body to its glove, each leg from the body to its shoe), from `fightPoseAt` of `src/boss/fight/choreo.ts`, found with `import.meta.glob` so that a tree without the fight builds and draws as before (the list is empty there). `framed` refuses a bolt when any place on it above floor height (z of 0 or more) is on a part or nearer than 60 px in a picture 1080 high, at any frame the bolt is drawn in (frames 0, 1, 2, 7, 8 of its life), each with that frame's lens and figure. What is under the floor's height is hidden behind the ground and is not read, save the foot itself, which keeps 60 and 30 px more, because the flash it lands with stands round it. Seen from above, a struck thing is refused when it is within `bolt.clear` (200 page px) of any place of the figure. Numbers: `BEYOND.bolt.seen.figure: [60, 12, 30]`.

MEASURED on the tenth join 8dfa47da (a scratch test that reads all 17 strikes and 3 pulses through 9 frames each, with and without the guard): two strikes change. 8928: foot (5,-415,-80) to (-55,-350,-80). 9108 (STAGE2, seen from above, flash only): from the seam junction (1140,300) to the pillar top (1775,373,210). All others are the same to the last digit.

The landing. Decision: every far bolt under a low lens lands, none tapers. The flare that stood 17 px wide at the foot, 6 px over the floor and drawn over everything (it showed as a stray dot beside the bolt) is, for a far foot, a soft flash on the bolt 0.3 of the way from the foot up to the floor's height, 200 px wide in a picture 1080 high, depth tested, so the ground in front of it cuts it and it shows as a dome on the ground line. `BEYOND.bolt.landed: [200, 0.5, 6, 1, 0.3]`. Why 0.3: MEASURED with the film's lens, the ground hides the bolt from about 19 px of height under the floor at 8929 and from about 70 at 9259; at the foot itself the flash was all but hidden at 8929, at 0.5 it stood as a ball over the line at 9259. The flare of a strike seen from above and of a strike beside the arrow is as it was.

MEASURED: "JOIN 8dfa47da, FRAMES WITH NO BOLT (8862 8868 8869 9000 9300), beyond.ts as pushed vs with guard and flash: 0 px differ in 5 pictures".

Not covered: a bolt that goes down behind a tall heap shows no flash. 9148, 9350 and 9438 are not drawn with the flash. At 8929 the flash reads weak.

Tests added to tests/c8s-sky.test.ts, none changed or removed: "keeps the bolt off the fighting figure of round two: ..." (the parts and not one outline, the 60 px on a made-up figure laid on a real bolt, the foot, a figure far away changes nothing) and "no far bolt ends in the air: ...".

## The shaft of light is off the top face of the Submit button (2026-12-01T03:13Z)

Finding of the boss helper, passed on by the lead: the wash on the face of the Submit button after the blast is the shaft (`cone`), drawn additive over it. MEASURED on my own head at 10250 (the face px without word, smoke and soot): as is (186.6, 117.5, 88.3), with the shaft off the face (167.0, 89.1, 59.0). It holds.

Trial on the tenth join 8dfa47da, sheet r27, mean of the plain face (the px of the top face within 20 of its median colour, about 26,000 px), approved (232.7, 100.9, 24.4): 10166 as is (234.8, 112.7, 51.6), a quarter (232.2, 105.2, 37.3), off (231.2, 102.5, 30.9); 10250 as is (237.7, 124.2, 69.6), a quarter (231.8, 107.8, 44.0), off (229.3, 101.5, 30.2); 10310 as is (239.7, 128.1, 74.1), a quarter (233.7, 109.7, 46.2), off (231.1, 102.5, 30.8).

Ruling of the lead: off the face (0). The button stays orange with its word on every frame; its life comes from its own material; the shaft goes on lighting the ground round it.

How: in the shaft's shader the sight line through each px is cut with the plane of the button's top face (place, size, turn and height from `buttonAt`, laid into the drawn space as the bolt's top is); inside the capsule of the face the shaft is drawn at `BEYOND.cone.face[0]` of its strength (0), and it is whole again from `face[1]` (8) page px inside the edge outward. MEASURED on my own head at 10250: 37,274 px differ, all inside x 1139..1495, y 692..809, the button.

Test added to tests/c8s-sky.test.ts, none changed or removed: "the shaft of light after the blast leaves the top face of the Submit button alone: ...".

## The one list in tests/b-finish.test.ts widened to the sky's file (2026-12-01T12:42Z)

Order of the lead: on the twelfth join (2f503453) tests/b-finish.test.ts line 332 was red, "is reached from nowhere but the finish: no other file of the site takes the standing figure in": expected [ 'arena/beyond.ts' ] to deeply equal []. The lightning guard (7d2d589b) takes the figure's rig in.

Decision: his second way, the import stays and the list is widened. His first way (the arrow's place from the shared stage state, the import dropped) is not possible with the same frames: the state of a frame holds the arrow's middle and three shares (`ViewArrow` in src/boss/view.ts: x, y, flat, power, arms, charge), and the guard needs each fist, shoulder, hip and shoe at every frame a bolt is drawn in, told at the bolt's first frame, so at frames the state does not hold yet. A third way stays open for the join: src/boss/finish/acting.ts hands on `STAND`, `toPage` and `StandPose` there (not on this branch) and not `shoulderOf`; with `shoulderOf` added to that line of the boss helper's file the guard could take the rig in through the finish and the list could go back to empty.

Test changed, named here: tests/b-finish.test.ts, "is reached from nowhere but the finish: no other file of the site takes the standing figure in", the last line `expect(takers).toEqual([])` is now `expect(takers).toEqual(['arena/beyond.ts'])` under one line of comment. No other assert touched, no file under src/ changed.

## The shaft of light is off the rim of the Submit button and off the arrow (2026-12-01T13:19Z)

Order of the lead, after the wreck helper's sheet 42 and the sheet critic's view: at film frame 10250 the light cone turns the Submit button salmon and the black arms and legs of the arrow beige. Checked on a scratch join of 3255999c with the wreck head 42b48765 (local, never pushed), frames 10106 to 10370 drawn with the cone, without it, and with the mend.

Cause. One: the wreck head carries a sky file older than 3255999c, without the cut for the face; on the join the face is the same with the cone on or off. Two: the shaft was drawn over everything with no depth test and had a cut for the top face only, nothing for the rim or the arrow. Three: it is added light in linear space, so it lifts dark things most: the black limbs went from (34.1, 33.3, 32.2) to (93.7, 82.6, 71.0) at 10250, the rim from (68.6, 55.3, 46.9) to (107.3, 89.6, 75.4).

Decision. The shaft is tested against the depth of the picture. Within `BEYOND.cone.clear[1]` page px outward of the face's edge and within `clear[2]` of the arrow's place (`view.last`, before it `view.arrow`) each px of the shaft takes the depth of the point where its sight line meets the plane `clear[0]` px above the floor, so it is drawn only where the picture is farther than that: the ground keeps it, the rim, the arrow's body, arms and legs do not. Elsewhere its depth is 0 and it is drawn over everything as before. The band of floor the button stands in, `foot[0]` page px outward of the face's edge, gets none of it and it is back whole `foot[1]` px further out. Numbers: clear [3, 24, 150], foot [16, 3]. 1 px instead of 3 took the light off a patch of ground beside the button (49,557 px changed outside the two things against 15,245); a round of 260 and a band of 60 took it off more loose stones than 150 and 24 do.

Ways not taken: a cut by the outline of the arrow in the shader (it would follow his limbs only as well as a handful of places do, and leave a rim of light or of dark); marking his meshes or the button's for a stencil (their files are not mine).

MEASURED on the join at 10250 (/tmp/sess/conemeas2.py): face mend (170.1, 78.3, 34.2) = cone off, 0 px more than 3 away (as pushed 7,186 of 27,985: the 8 px the face cut took to come back); rim mend (68.6, 55.3, 46.9) = cone off, 0 px; limbs mend (34.5, 33.6, 32.5) against cone off (34.1, 33.3, 32.2), 435 of 17,399 px more than 3 away, thin edge lines. Ground lit more than 6 above cone off outside the two: 491,247 px as pushed, 489,276 with the mend. Cost: about 1,943 px outside the two change by more than 6: small stones in the two rounds lose the lift.

Not the shaft's: on that join the face without any cone is (170.1, 78.3, 34.2) against the approved (232.7, 100.9, 24.4); on the tenth join it measured (229.3, 101.5, 30.2). Cause unknown here.

Test added to tests/c8s-sky.test.ts, none changed or removed: "the shaft of light after the blast lifts neither the rim of the Submit button nor the arrow: ...".

## The pushed shaft mend on the sky's own tree, and the whole suite on ea7e0346 (2026-12-01T14:44Z)

MEASURED on the sky's own tree (no wreck head in it), sky file of 3255999c against ea7e0346, px darker by more than 6: 10166 70,325; 10250 175,735; 10310 147,830. The depth plane 3 px over the floor cuts the shaft off the ground there: a dark cut with a straight edge round the arrow and a dark band round the button. On that tree the ground stands up to about 12 px over the floor's zero (the cut is there at a height of 6 and of 10 and gone at 16); a height of 16 on the wreck join turns the lower loop of the limbs pale again (4,008 px at 10250, 8,303 at 10310, 5,584 at 10370 against a height of 3). So the mend as pushed holds on a join with the wreck head only. Owed: a way that does not hang on the height of the ground.

Whole suite on ea7e0346: Test Files 2 failed, 268 passed, 9 skipped (279); Tests 27 failed, 3121 passed, 40 skipped (3188); exit 1. 26 are in tests/config.test.ts on film.maxSeconds (his number, not touched), 1 is tests/b-video.test.ts line 84 (passed to the wire helper by the lead). The same 27 are red with the sky file of 3255999c.

Decision: trials that need another helper's head are drawn on a scratch join of local commits that is never pushed; what is kept is applied to the branch after it.

## The boss head joined, and the storm's veil kept off the orange cap (2026-12-01T14:44Z)

On the lead's word the boss head c3668edf is merged into this branch locally (a582238b), for its record of where the cap is (src/boss/film/cap.ts). Not pushed.

Found by the critic: the veil (the storm's shade, a plane that multiplies the picture) lay on the orange cap of the Submit button. MEASURED on the join, face median as is against the whole sky hidden: 10020 (172, 82, 37) against (209, 98, 41); 10076 (149, 66, 19) against (227, 102, 31).

Decision. In the veil's own shader the share of the veil drawn is `BEYOND.veil.face[0]` (0) where the sight line through the px meets the cap, by the boss's own `capSd` and `capUniforms`, the cap taken with `face[2]` (1) of the depth of its side walls, and it is back whole `face[1]` (2) px outside the outline. The shade, the flash and the veil's lights are cut alike. The boss sets the cap in the film only (src/boss/look1/dread.ts, `capSet`), so outside the film the veil is whole. The boss draws nothing a second time and no file of the boss helper is edited.

Way not taken: finding the cap from the button's pose and lean in this file (it sat about 35 px too high at 10000 and 10020).

MEASURED on the join (as is against mended, face median): 10000 (172, 87, 47) to (207, 101, 50); 10020 (172, 83, 39) to (209, 98, 42); 10040 (172, 77, 25) to (211, 95, 31); 10076 (149, 66, 19) to (227, 102, 31); px that change by more than 3 outside the face's outline 3,815, 11, 9 and 384. At 10250 and 10370 the veil changes 0 px and the face is (232, 100, 21); the approved face is (232.7, 100.9, 24.4). What is left under the beam at 10000 to 10040 is the boss helper's beam wash, by the lead's word, and the lit-sign look at 10076 is mended by the boss helper's light on the rim and the ground, not by shade put back on the face.

Tests added to tests/c8s-sky.test.ts, none changed or removed: "draws none of the veil where the sight line meets the orange cap or its side walls, ... on a tilted and turned button too ..." and "at 10000, 10020, 10040 and 10076 of the film the boss says where the cap is and none of the veil is drawn inside its outline; ...". They work out the share with the boss's own record of the cap; they draw no picture.

Checks on a582238b with the veil cut: live frames 0 px differ in 8 pictures against the base; film frames outside the scene against the stills from before the join: 600, 2400, 4000, 5600 and 7400 differ by 0 px, 7000 by 518,258 of 518,400. Frame 7000 drawn on a582238b without the veil cut differs from it with the cut by 0 px, so that change came in with the boss head and not with the cut.

## The veil cut holds only where the cap is what the picture shows (2026-12-01T15:24Z)

Fault found in 0dc6d089 while drawing the frames before 10000. MEASURED on the scratch join, as is against 0dc6d089's cut: at 8082 (the warning shot, lens from above, the boss standing open) 10,783 px change by more than 3, largest 85, in the box x 862..1052, y 507..599: the boss's dark core and arms stand in front of the place the boss names as the cap, and the cut took the storm's shade off them in the shape of a rounded bar. At 7600, 7680, 9700, 9850 and 9950 the cut changes 0 px (the veil is not drawn under a low lens, and the shot table has every row from 7700 to 9667 low; the finish lens is low after it); at 9985 and 9995 it changes the face only, (173, 77, 23) to (210, 94, 29), 8 and 25 px outside it.

Decision. The share of the veil left off the cap is drawn as a second piece of the veil (`veilOver`, the same shader and the same uniforms), tested against the depth of the picture: each px of it takes the depth of the point `BEYOND.veil.face[3]` (4) px in front of the cap's top on its sight line and passes only where the picture is nearer the lens than that. So what stands in front of the cap keeps the whole veil and the cap itself has none. The second piece gives exactly what the first left out (the whole veil divided by the first piece), so the two together are the veil as it was, on the soft 2 px of the edge too. A first try that gave the left-out share by a plain mix left a thin line of light round the bar (249 px, largest 20).

MEASURED on the scratch join with the mend: 8082 as is against mended 0 px differ by more than 3 (454 px differ at all); 10000, 10020, 10040 and 10076 against 0dc6d089's cut 0 px differ.

Tests in tests/c8s-sky.test.ts. Changed (both added in 0dc6d089, a local commit): in "draws none of the veil where the sight line meets the orange cap ..." the number list is now [0, 2, 1, 4] and the pinned uniform line names the fourth number and the matrix. Added: "whatever stands 4 px or more in front of the cap keeps the whole veil: ...". None removed.

Not looked for: a thing that is see-through (smoke, sparks, the beam) in front of the cap has no depth, so over the cap it is drawn without the veil's shade as before.

Found on the way: frame 10020 drawn fourth in one run after 9700, 9850 and 9950 differs from the same frame drawn alone by 240 px, 20 of them by more than 3. The code is the same in both. Cause not found yet.

## The veil cut: 12 px in front of the cap, not 4 (2026-12-01T15:49Z)

Fault found in 075aa1c8 on the first frame drawn from its clean tree. MEASURED on the sky's own tree (boss head in, no wreck head) at 10020: against 0dc6d089 24,971 px differ by more than 3 and the face median went back from (209, 98, 42) to (173, 83, 40): the second piece of the veil passed its depth test on most of the cap. Cause, MEASURED by drawing the second piece in plain red with the number changed: on that tree the orange face itself lies between 4 and 8 px in front of the plane the boss names as the cap's top (5,714 px of the cap red at 4, 0 at 8, 12, 20 and 40; a sight line through the middle meets the face 6 px before the plane). On the scratch join the face does not lie in front of it (0 px of the cap red at 1 and 4 at 10000). Why the two trees differ is not known; the place of the cap is the boss's.

On the scratch join at 8082 the boss's core and arms in front of the cap are all 20 px or more in front of it: 9,770 px red at 4, 12 and 20, 9,633 at 40, 7,773 at 80, 1,195 at 160.

Decision: `BEYOND.veil.face[3]` is 12, between the 8 that the face needs on the sky's own tree and the 20 that the boss's body allows at 8082. It is also the depth the boss's own cut takes under the cap (`CAP.under`). The test pins the number and that it stays over 8 and under 20.

Test changed in tests/c8s-sky.test.ts (added in 075aa1c8, a local commit): "whatever stands 12 px or more in front of the cap keeps the whole veil: ..." (was 4), with the two bounds added. None removed.

## After the veil cut: the push, the trials that followed, and the face at 10106 (written 2026-12-01T19:18Z)

Pushed on the lead's word by id: 9fca6dd3 (origin agent/c8s-sky = 9fca6dd3). Checks on it, MEASURED: "EXIT tsc 0"; live frames check "LIVE STILLS hd49 vs base8: 0 px differ in 8 pictures"; unit set 32 files, 393 tests passed; whole suite 48 failed, 3242 passed, 40 skipped (27 known, 21 that are red on the boss head c3668edf alone).

The 240 px at 10020 between a frame drawn alone and the same frame drawn fourth in a run: cause not found. Parked by the lead as a known, low item; no more draws spent on it.

Trials, none committed:
- The cone kept off the arrow and the button by a stencil mark (r39): unseen twins of the solid meshes of the arrow's group and of the button's group write a bit of the stencil before the cone and clear it after; the cone draws where the bit is not set. MEASURED on the scratch join 7ca19a93, px more than 3 from the cone off, pushed / new: 10250 face 0/0, rim 0/0, limbs 11/2; 10370 face 0/0, rim 0/0, limbs 276/0; 10166 limbs 5/0; 10310 limbs 246/0; 10400 limbs 129/0. A first version without the foot band lit a 1 px slit between face and rim (506 px); the band is kept. The critic took the way as a step and did not take the cone's look (cannot be seen on the join; a milky wedge on the sky's own tree). The groups are to be found by name first (`boss-button`, `stand-plane`, named by their owners in c26a1b5a and 1a2cc6f3), by place as the fallback.
- A bolt at FALL (r40, r41). Found: as pushed no bolt is drawn in the shot from 9558; the boss's guard ring fills the picture's width and every far foot is refused. Trial: a narrower guard for this one strike, its own jaggedness, a second stroke on its own path, taper 2.4 to 0.2, no ring at the foot. MEASURED on the join, 9558 to 9566: Submit button 0 px differ at any level; arrow 0 px by more than 1 level (56 px by one level on two frames); nearest core px to the arrow 136 px. The critic: taper, kinks and second stroke met; the foot and the light on the world not met. Decision of the lead: the sky says one uniform a frame (`skyStrike` in roomlight.ts: foot x, y in page px, its height, strength 0 to 1) and the boss and arena helpers light their own materials from it.

Decision: no frame of the sky's own tree is shown as the film (stones stand before the button's word there); sheets are drawn on a join.

### The face at 10106

Found by the wiring helper and the critic: with the veil cut the orange face at film frame 10106 read mean (240.8, 110.0, 28.6) against the approved (233, 101, 24); green 9.0 over, outside the bar of 8. With the whole veil it had read (224.2, 98.4, 24.8), red 8.8 short.

Mend: `BEYOND.veil.back: [0.55, 0.4, 0.75]`. The veil's cut over the cap stays whole to GONE and past it; while the storm breaks, 0.55 of the veil's shade comes back over the cap, eased in between 0.4 and 0.75 of the day being back (`roomDayNow`). From 120 frames after GONE the room has no dusk and the veil is not drawn. A first try in step with the day (share 0.8 of the day) put 10080 at red 215.9, 17 short, and was dropped.

MEASURED on the thirteenth join 6dc2ae1f, pushed to new, largest orange blob (r over 170, r minus b over 110, g 60 to 170): 10106 mean (240.8, 110.0, 28.6) to (233.3, 103.8, 26.6), 26 to 83 in 100 within 8, the word 0 px by more than 3, 0 px outside the button's box; 10080, 10250, 10370: 0 px differ at all; 10130: 0 px by more than 3.

Test added in tests/c8s-sky.test.ts: "keeps the cap free of the veil until 0.4 of the day is back after GONE, then brings 0.55 of its shade back over the cap by 0.75 of the day, which is film frame 10106; ...". None changed, none removed.

Seen and not mended here: blue on the face is 8.8 over at 10080 and 15.9 over at 10060, as pushed; the veil is not on the face there.

MEASURED on the same join every ten frames from 10060 to 10230, median of the face, pushed to new: 10090 (240, 110, 31) to (236, 107, 30); 10100 (242, 111, 29) to (233, 104, 27); 10110 (240, 109, 27) to (234, 104, 25); 10120 (238, 106, 24) to (235, 103, 23); 10130 (235, 103, 22) to (234, 102, 22); 10140 and 10150 the same median, 0 px by more than 3; 10080 and 10150 0 px differ at all. From 10160 the veil is not drawn (room light under 0.004) and the median stands at (232, 100, 21) to 10230. The largest step of the new median between frames ten apart from 10080 on is 3 levels a channel.

Not the sky's, MEASURED with the whole sky object switched off for one draw each: the face at 10060 (mean (229.5, 106.9, 39.9), blue 15.9 over) and at 10070 (mean (219.4, 98.6, 31.4), red 13.6 under) reads the same to the tenth with and without the sky.

The doubled word at 10106 is the draft setting's two samples a frame: at the final setting (24 samples) the word is one smear along the move.

## Draft notes for pipeline/change002/c8s-sky.md, written 2026-12-01T21:12Z

- Push of 08095736 (veil.back) on the lead's word by id; origin stood at 9fca6dd3 and was an ancestor.
- skyStrike: one uniform per frame from the sky (the foot's place and the strength of the stroke), exported from roomlight.ts; the boss helper lights the boss from it, the arena helper may light the ground. Name taken by the lead. Uncommitted.
- Bolt r42 (uncommitted, bolt8.py with bolt9.args). Decisions: keep the lead's zero on the arrow; the larger core at the top, because a path nearer the middle is refused by the top-bar guard; the knot at the foot, since the join's camera shows the bolt at the far right and not at the boss; the sink trial refused (the far rim does not hide the trunk). Refused: bolt6 (knot in mid-air, stair steps), bolt7 (beads, a line under the knot). Mask measure at 9558, 9560, 9565 against pushed: button 0 px at all; arrow 0 px over 3 levels, 489 / 74 / 0 px by 1 level; core px within 60 px of the arrow 0.
- ARMS strike: the pale frame 9667 is the ARMS strike at 0 frames after the cut (proved by one draw with it off). My pick: drop it; second: move by 6. Waits for the lead.
- 10070 dip: read as the cap's fade; passed to the boss helper, who took it.
- Stretch 8262 to 8790 (uncommitted, sky4.py): the deck closes by degrees HIT2 to TURN (dark 0.7, open [0.12, 0.38]), room curve to 0.92 over the same frames, seven sheet flickers (gain 2.6, room 0.4), no bolt. Cost 0 frames of length; frames 8251 to 8767 change. Flags sent: the arrow's white body darkens with the room by up to 9 levels; the pushed power-up frames 8747 to 8767 change. The sky-only variant (sky2.py) moves 0 px of the arrow's white body and reads flat and small.
- No test changed or removed.

## FALL strike, draft bolt10 (written 2026-12-01T22:15Z, not committed)
Decision: the stroke is a far stroke that ends behind the far ground's rim: its foot stands on a ring of its own (2750 from the page's middle, beyond the bed's edge), the trunk goes on 500 below the foot so the bed cuts it, and no flare is drawn. It stands at the right edge of the right smoke column (foot at 0.906 of the width at 9558), where the rim's line is seen.
Decision: the fat body runs down the main way as pieces with round joins and an edge broken by 3 px; a hot line 3.6 px wide runs down the fine way inside it; frames differ by width (1, 0.85, 0.66, then 0.8, 0.6) and forks shed (0, 1, 2, then 2, 3).
Decision: the room's flash keeps the pushed place (lightAt) so the room's light does not move with the foot.
MEASURED (kb vs kp, masks km): arrow 44 / 17 / 0 px by 1 level at 9558 / 9560 / 9565, 0 px over 1; button 0 px; nearest bolt px to the arrow 205 / 240 / 303 px.
UNKNOWN: the layer of the 1 level px; keeping the room's flash at the pushed place moved none of them.

## bolt11 parked (2026-12-01T22:37Z) for the lead's new first job (cone on the cap, 10330 to 10378)
State: /tmp/sess/bolt11.py writes bt2/src/arena/beyond.ts from beyond.bolt10.ts; job /tmp/sess/jobQ.sh (TAG, FRAMES) copies bt2 into the tree. Stills kc 9558, 9559, 9560, 9565 (body as light by MAX blend, foot to a point behind the rim, glint on the far ground, gap at 9560, cool share on the cloud patch).
Open: the hot line reads 244 not 255 (cause UNKNOWN; next trial: body mesh at order 32); the sky smoke light code has no effect and goes out: the column by the stroke is the arena helper's mesh arena-fire-smoke-columns in src/arena/lava/fire.ts (the earlier note that it is painted in the sky shader was wrong for this column); skyStrike.w to follow cool for the column's owner.

## Cone on the Submit cap, the lead's first job then its correction (written 2026-12-01T22:59Z)
- The lead's correction: no A and B drafts now; only point 1 in three lines; the camera helper draws 10330, 10340, 10352 from a clean cb4be3a6.
- Decision: I had already drawn 10340 with the cone on and off before the correction reached me, so I finished that measure with masks on 10300, 10340, 10378, 10400 (draft patch only: `__cone='off'` switch by conedbg.py and paint.py; tree restored, status 0). No A, no B drawn.
- MEASURED on a clean cb4be3a6, hd: button mask changed px by the cone 0 on all four frames; cap thirds on = off: 10300 (234,102,21) (232,100,21) (232,100,21); 10340 (229,99,20) (219,94,19) (229,99,20); 10378 (220,95,19) (232,100,21) (232,100,21); 10400 (219,99,24) (232,104,39) (233,101,21). Arrow mask: 1,404 / 1,125 / 1,429 / 485 px changed (1,132 / 933 / 1,203 / 366 over 1 level, greatest 87 / 96 / 70 / 86) of 24,496 / 26,195 / 19,067 / 5,179: a patch between the low limbs and the lower edge of the low limb. Limb median (dark px of the arrow mask) on = off (31,30,29), (34,33,32), (28,28,27); at 10400 on (28,27,27) off (26,26,25). Whole frame changed by the cone 43.7, 43.8, 43.1, 21.0 in 100.
- STATED from code: 3255999c (face) and ea7e0346 (rim and arrow) are ancestors of 08095736 and of cb4be3a6; the cone is drawn while roomShaft > 0.004, that is from 10079 (WALK 10070, eased over 240 frames, full at 10310) to the scene's last frame 10436; the face mask is on whenever the cone is drawn.
- Open: the cone's px on the arrow's low limbs (over 1 level) at these frames. The pushed mask keeps the arrow within 24 px of height and 150 px of its place; the name-first lookup waits for the wiring join.
- Camera helper's sheet W (seen by me): on its trial near lens for 10300 to 10400 (scratch j21 = cb4be3a6 + its camera) the cone lights the raised arm and fist grey brown (fist (94,82,68) on, (9,9,9) off) and ends at a hard straight line near the elbow; cap (231,100,21) both ways. Its lens: { on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }. Decision: name it to the lead in the next mail with the mend I would draft (the cone clears the arrow by its own drawn shape, by name, on any lens), draft only on his word; bolt goes on. (noted 2026-12-01T23:16Z)
- Deleted by slip with the superseded stills: K/ca-f10340.png and K/cz-f10340.png (the sent sheet send/r51-cone-10340.png stays; redrawable with conedbg.py).

## 2026-12-01T23:32:37Z cone first
- DECISION: the cone comes before the bolt (critic mail, lead points c and d). Bolt parked at bolt12.
- Cause of the arrow patch and of the ruled line on the raised arm (STATED from the code): the cone cleared the arrow by a place on the floor (150 px round its feet, 24 px of height), not by shape.
- Draft A (conA.py): stencil bit 64 written by the solid meshes under stand and boss-button, found by name; the cone tests NotEqual 64. Place mask stays as fallback. Way B: cone.fade [130, 70] before PRESS.
- r52 sent to the critic: TAKEN AS PROOF of the cause, draft A a step, no commit. Asked: pictures, mask shrunk by 1 px, near lens, 10330/10352/10378, way B.

## 2026-12-02T00:05:38Z cone drafts
- r53, r54 taken as proof by the critic for the figure (draft A). No commit until the ground draft is viewed by critic and Builder.
- New rule (Builder via critic): figure shrunk by 2 px exactly 1 level, over 1 a fail; outline at twice size as cone off. Count on every cone sheet.
- Ruling lifted for a draft: the cone on the ground must read as light, veins and specks kept (std of mean RGB within 2 of cone off in lit boxes), soft fall-off, no straight edge at crust plates, Submit face untouched.
- Found: straight edges at the crust plates come from my own place mask (within 150 px of the arrow only what is under 3 px high is lit); draft G drops the place when the names are found.
- Found: words Click to submit 23 levels paler under the near lens with the cone (pushed and A). Mend: second cone pass that multiplies (DstColor, One).
- DECISION draft G (conG.py = conA + conInk + ground): ground share [mul, add, r0, r1]: within r0 px of the button the light multiplies (1 + L*mul) with a haze share add; past r1 haze as before. Ways by globalThis.__cone G:mul:add:r0:r1 for trials only.
- MEASURED 10378 draft A: figure shrunk 2 px: 81 changed, 50 over 1, 26 over 15, max 28, at the low left limb (x 903..965, y 765..807): the soft edge is wider there. To check under G.

## 2026-12-02T00:46:25Z ground draft and shared draw
- Builder ruled: the figure stays wholly unlit by the cone; cut-out look is mended on the acting side. Two bars for the ground draft: ink of Click to submit within 2 levels of cone off on both lenses; stones keep their dark sides.
- Found (MEASURED by trial g4 to g9): the dark crust round the button is the wounds marks layer drawn at order 45.7, after my cone at 31, so it never took the cone; at order 45.72 (after the marks, before their glow at 45.75) the plates take the light and the straight edges go.
- Draft G now: pool on the floor (perpendicular distance from the shaft axis, reach px, squared soft fall, grain from the noise picture) multiplies; haze share on the ground; full haze only toward the sky and past far[0..1]; words box: haze becomes a multiply by haze/page. Trial g10 = fall 3, haze 0.08, reach 220, order 45.72: present lens 10340 button 0, figure shrunk 2 px 0 over 1, critic veins box spread 23.1 against 24.9 off, ink 38 = off. g11 (fall 4) changes 6 px of the button: rejected.
- Shared draw (Builder, Brandon waits): my job stopped by process group, tree restored (status 0); slice 10222 to 10370 started in /tmp/p18 with the preview helper own files in /tmp/share. Near lens g10 at 10340 and 10390 not drawn yet.

## Change Note 013, item 8 (written 2026-12-02T01:01Z)
- The critic's r55 ruling: ground draft taken as proof of the rules, not as light. Then the Builder's ruling under item 14: the ground draft does not live; nothing new drawn into 10238 to 10400; draft kept in scratch (/tmp/sess/conG.py), uncommitted. Near lens dropped.
- Shared draw slice 10222 stopped on the preview helper's word at 22 pictures (process group, then the node by its id).
- The note file was not on my machine; I worked from the Builder's and the critic's wording of item 8. Decision: the dark starts at cue ARRIVAL (7644, the Submit button comes out) and reaches 0.81 at ARRIVAL + 56, where the curve already was; the long shadows start at ARRIVAL too. Applier /tmp/sess/it8.py. The arrow's glow (gold.ts line 82, pain.ts line 322) reads the curve, so it moves with it.
- Tests red on the draft, to be rewritten from DARK to ARRIVAL at the commit: c8s-roomlight "is day until DARK and starts to fall there", "never brightens from DARK to ARRIVAL...", "draws the frame at which the site hands the live page...".
- Sheet t2 (7500, 7510, 7560, 7640, 7650, 7665, 7700, 7740, before and after) to the critic, then to the Builder.
- (2026-12-02T01:13Z) Note 013 read whole (Builder's attachment). Cue named: ARRIVAL 7644 (only the pointer moves up to 7644; 7645 is the first frame of lens row crack). Critic on t2: taken as a step; drain not ruled until its strip; 24 not wanted by the critic; the Builder asked for 24 beside 56 (sheet t6) and arrow cuts (t5). Strip t4 sent (greatest step without a lens change 11.5 levels).
- Pale cap as it comes out: the boss helper's material (kit.button clear coat mirroring the room, dread.ts line 285); probes capP.py, capQ.py, capV.py in /tmp/sess (scratch only, never committed). Line offered to the Builder: film branch times (f <= CUE.ARRIVAL + 56 ? Math.min(1, 0.25 / roomDimNow()) : 1).
- Arena helper: its lava and fires follow roomLightNow/roomDimNow, nothing before FORMED; no edit needed there.
- /tmp/slice-10222 deleted on the Builder's and the preview helper's word.
- (2026-12-02T01:36Z) Critic took t4 (drain over 56) and t5 (glow). Builder: 56 is the working length; bolt r50 held (fight re-laid to the music). Commit of item 8 ready as /tmp/sess/it8c.py (roomlight.ts + three tests of c8s-roomlight rewritten from DARK to ARRIVAL; 41 of 41 green on scratch); held until the boss helper's cap hold, by the critic's and the Builder's word. Decision: I do not commit until the Builder says so, because his digest says both "go" and "not committed without it".
- Traced (sheet t8): grey bar under the page's edge at 7648 to 7672 = my sky dome through the far ground's hole; veined ground = mine; black bar = not mine, not the arena group, not the page's 30 parts (owner UNKNOWN, by exclusion the page slab's front face). Closing the hole changes frames after 7700 (8400: 10,321 px up to 15 levels): not done; a fill for 7645 to 7699 offered. The doubled arrow at 7650 = the draft tier's 2 shutter samples.
- Probes in /tmp/sess, scratch only: byX.py, byH.py, capP.py, capQ.py, capV.py; kf6.mjs takes TIER.
- Open question to the Builder: a commit on agent/c8s-sky sits on 622aaa63, so a push carries the ARMS drop.

## Item 8, the far ground under the page (draft, written 2026-12-02T01:45Z)
- The sheet critic asked for it on t8: the hole of the far ground filled only for the frames of the film's first row ("crack", ARRIVAL + 1 to 7699), since the item 8 draft makes the flat band under the page's edge plainer ((88,85,84) before, (172,170,168) in the draft).
- Done as a plane of the far ground's own material in the hole (`plug`), shown by `bedWhole(frame)`: true while the film's row is the row that holds ARRIVAL + 1. No new number.
- New test in tests/c8s-sky.test.ts: "draws the far ground under the page too in the film's first row only...". No test changed or removed by this.
- MEASURED at 960x540, draft against fill: 7648 39,539 px (rows 430 to 471), 7660 51,845 px (rows 449 to 504), 0 px at 7672, 7698, 7699, 7700, 7740, 7900, 9980, 10300.
- CORRECTION: the 10,321 px at 8400 named with the trial of the closed hole is not the hole: 8400 differs by the same px when 7648 is drawn before it in the same run, with or without the fill. Owner UNKNOWN.

## Fill mended, three traces (written 2026-12-02 02:40Z)

- The fill's join (critic's one mend): one plane, one pattern; the fill's own material thins its glow inward, `skirt.under: [0.35, 60]` (to 0.35 of the glow over 60 px inside the gap's edge). MEASURED at 960x540, mended against first fill: 0 px at 7672, 7698, 7699, 7700, 7740, 7900, 8400, 9980, 10300. Critic: TAKEN AT DRAFT (t10). Commit version (it8c.py + fillc.py with the mended fill): tsc EXIT 0, vitest of my two files "Tests 42 passed (42)" EXIT 0, on scratch over cb4be3a6.
- Trace 1, the black bar at the foot of 7664 to 7672: the `edge` mesh of the site's page slab, src/shell/real/ground.ts. MEASURED: with it hidden the bar at 7668 (rows 470 to 507) turns from about (18 to 22) to (32 to 37), 39,433 px. Not a caption panel, not the arena, not my file.
- Trace 2, the line at the foot of 7699: the arena's floor (src/arena/ground.ts), the dark side wall of a slab with its seam beside it. At 7697 it stands about 4 rows lower (rows 532 to 535 against 528 to 533).
- Trace 3, 8400 differs with what was drawn first. MEASURED: 10,404 px, up to 17 levels, rows 189 to 287, columns 483 to 707. Cause: src/cursor/model/effects.ts line 189 copies look.key.colour once when the arrow's smoke is made; my roomLightApply (src/arena/roomlight.ts line 107) writes the dusk colour into that array while a dark film frame is built. Copy logged: (0.7031, 0.8029, 0.9821) when 8400 is the session's first frame, (0.9948, 0.9720, 0.9456) when 7648 is, day is (1, 0.975, 0.945). "8400, 7648, 8400": the second 8400 equals 8400 alone (0 px), so it is set when the smoke is made, not by the frame before. With the copy set each frame, to day or to the room's colour now: 0 px between the two orders. Excluded by probe: the six lamps and their shadows (0 px), the soot trail (0 px), the gold rim (not the cause), the draw order of clear things (same list of 66).
- Decision: I do not edit effects.ts (not my file). Lines proposed to the Builder. Slip: none.
- Camera helper's planned lenses of the new fight (cue sheet 3b, draft frames; noted 02:42Z): four lenses stand at or beyond a brink: D7 10525 to 10581 (east, 35 degrees down, no sky), D8 10582 to 10639 (east brink, at floor height, 4 degrees UP: outer east face, sky north-west to about 34 degrees up), E7 11097 to 11153 (east brink, band of sky about 7 degrees over the west-north-west horizon), G1 11611 to 11667 (137 px beyond the west brink, horizon at the top edge). For my far ground and sky: D8 looks at the outer face of the arena from outside and low, where the far ground's hole and the plates show; to check when frames come.
- Effects helper's 6798 (its MEASURED): two see-through meshes with one renderOrder at one place, sorted by object id, so the one made first was drawn under. Checked my own by reading beyond.ts (STATED): shared draw orders are veil and veilOver (BEYOND.veil.order), flare and answer (33), bolt, splash and lit (32). All are made in one maker in a fixed order, so their ids keep one order whatever a session draws first; all but the veils are additive, where order changes nothing. No change made.
- Remainder closed (MEASURED, 02:44Z): with the smoke's copy held at day's colour, 8400 drawn first against 8700 drawn first: 0 px; against 7279 drawn first: 0 px. So the 1-level remainders were the same copy at slightly different tints.
- Builder chose WAY DAY (02:48Z); effects.ts is the arrow's file, the acting helper applies /home/user/workspace/arrow-smoke-day-colour.patch on its branch with one test. MEASURED on plain cb4be3a6 with the patch in its exact form, 960x540, frame 8400: patched 8400 first vs patched 7648 first 0 px; patched 8400 first vs unpatched 7279 first (a session started by day, standing for the film in order) 0 px; unpatched 8400 first vs unpatched 7279 first 10,404 px, 17 levels. Passed: arena helper (floor wall at 7699), preview helper (slices in the dark).
- Other one-time copies of what roomLightApply writes (02:50Z), by reading: look.key.colour is read at effects.ts 189 (once, the fault), renderer.ts 337 (each frame), table/real/lights/index.ts 113 (each frame), pages/step2/real/dial.ts 536 (once, the dial's glint, made on first build of the step 2 dial). look.dome.colour: renderer.ts 340 only (each frame). MEASURED: in sessions whose first frame is 8400 or 7279 the dial's glint is never made (a log line at its making printed nothing), so it does not reach the dark's slices.
- Decision (02:56Z): the one commit of item 8 is made on a new local branch agent/c8s-sky-item8 cut from the join cb4be3a6 (the Builder allows 08095736 or the join; the boss helper's cap light needs the boss's files as the join has them), so 622aaa63 does not ride. Push target is the Builder's to name at the push ask (origin agent/c8s-sky at 08095736 is an ancestor of the join, so a push there is a fast forward). The boss helper's part comes as its own patch, applied as sent; I edit none of its files.
- Builder's conditions for the commit: boss helper's 5 red unit tests at 0; 0 px at 7700, 10238 and 10380 measured on that tree; full suite; clean-copy frame; critic's 7652 and 7668 at 960; live-site frames check; one line on the site's own path at the press of I am human; the critic's line on the cap sheet; then the go.
- The site's own path (STATED by reading roomlight.ts line 82 to 87): every reader of the curve gets 0 when there is no film frame, so on the live site nothing of mine darkened at the press before and nothing does now; the change of item 8 is in the film only.
- Joined tree, uncommitted, branch agent/c8s-sky-item8 at cb4be3a6 (03:21Z): it8c + fillc + the boss helper's cap patch v1. MEASURED: tsc EXIT 0; at 960x540, both sessions started on day frame 7279, joined tree against the bare join: 7700 0 px, 10238 0 px, 10380 0 px; 7652 518,340 px; 7668 517,118 px. Full suite on that tree: Test Files 2 failed, 327 passed, 9 skipped (338); Tests 27 failed, 3482 passed, 40 skipped (3549); EXIT 1. The 27: 26 in tests/config.test.ts (film.maxSeconds 165 s against 188.85 s, his number, stays red), 1 in tests/b-video.test.ts line 80 (stage hash, received 18400f8e, expected 2acd56e0). The same 27 with the same received hash on the bare join (the two files run alone: Tests 27 failed, 91 passed, EXIT 1).
- Cap v1 put on hold by the boss helper: it also lit the page's button before ARRIVAL (its MEASURED: 7640 20,690 px, 7643 20,099 px, 7644 19,825 px). v2 binds the hold to frames from ARRIVAL on. Tree restored clean; everything is drawn again on v2.

## Item 8 of Change Note 013, the one commit (written 2026-12-02T03:56Z)

Branch agent/c8s-sky-item8, cut from the fifteenth join cb4be3a6, so that the local 622aaa63 (the ARMS drop, unpushed) does not ride. Local commit on the Builder's word; no push without its go by id.

What is in it:
- Sky, src/arena/roomlight.ts: the room is day until ARRIVAL (7644, the frame at which the Submit button comes out of the page and the boss begins to form); from there the daylight drains over 56 frames to where the curve already stood at 7700. The long shadows wait for ARRIVAL too. The arrow's halo and his face's own light read the same curve (src/cursor/act/gold.ts line 82, src/cursor/act/pain.ts line 322, not edited), so they begin at 7645 with the dark and not at the press on the box.
- Sky, src/arena/beyond.ts: the far ground is drawn under the page too for the film's first row only (7645 to 7699), by one plane `plug` with its own material that thins the glow inward, `skirt.under: [0.35, 60]`, shown by `bedWhole(frame)`. The ring's own shader is untouched.
- Boss helper, by its patch boss-cap-item8-v2.patch applied as sent (src/boss/film/cap.ts, src/boss/look1/dread.ts, new tests/c8s-boss-caphold.test.ts), in its words: "boss: the Submit cap holds the page's orange from ARRIVAL to ARRIVAL + 44 while the room darkens and eases back to the standing look by ARRIVAL + 56 (note 013 item 8); film path only; draft, taken as a step by the Builder." v2 starts the hold at ARRIVAL + 1, so no frame before 7645 is touched by it.

Tests. Changed, tests/c8s-roomlight.test.ts, three, the same checks moved from DARK to ARRIVAL: "is day until DARK and starts to fall there" now "is day until ARRIVAL, through the tick of the box and every frame after it, and starts to fall there"; "never brightens from DARK to ARRIVAL ..." now "never brightens from DARK to 56 frames after ARRIVAL ... is a quarter of the light 56 frames after ARRIVAL with no step of more than a twentieth on the way ..."; "draws the frame at which the site hands the live page over to the film ..." now ends "the long shadows wait for ARRIVAL, grow in after it over about 30 frames and stay". Added, tests/c8s-sky.test.ts: "draws the far ground under the page too in the film's first row only, from the frame after ARRIVAL to that row's cut, and never on the site". Added by the boss helper: tests/c8s-boss-caphold.test.ts, 2 tests. None removed.

MEASURED on the tree as committed, before the commit, at 960x540, every session started on the day frame 7279:
- Against the bare join: 7700 0 px, 10238 0 px, 10380 0 px. 7699: 113,957 px of 1 level at most. 7640, 7643, 7644: 518,320, 518,321 and 518,319 px, the whole picture: there the join is at its darkest and item 8 is the change.
- Cap v2 on against cap v2 off: 7640 0 px, 7643 0 px, 7644 0 px.
- tsc EXIT 0. Full suite: Test Files 2 failed, 327 passed, 9 skipped (338); Tests 27 failed, 3482 passed, 40 skipped (3549); EXIT 1. The 27 are the standing ones, red the same way on the bare join: 26 in tests/config.test.ts (film.units 188.85 s over film.maxSeconds 165 s, his number), 1 in tests/b-video.test.ts line 80 (a stage hash, received 18400f8e).
- The arrow from 7644 to 7700 (sheets t13, t14): his face (90th percentile of a 50x50 px box) 219, 247, 227, 225, 224, 249, 249, 248, 244, 238, 234, 224 at 7644, 7645, 7648, 7650, 7652, 7655, 7660, 7668, 7676, 7684, 7692, 7700; the ground round him 215, 219, 219, 220, 218, 215, 204, 182, 157, 130, 109, 100. He does not go dark ahead of the room. My words "near black" on sheet t12 were a misreading of a half-size tile.

Known and owed before any push (the Builder's point 2): from 7602 the film stands the boss helper's 3D cap in for the page's flat Submit button, and the cap's own light before GONE is `TALL.ember * roomLight` (src/boss/look1/dread.ts line 36). Item 8 makes that 0 up to 7644, so on 7603 to 7644 the cap is lit by the room alone and stands browner: the boss helper's MEASURED medians are (190,76,25) for the page's flat button up to 7601, (146,67,28) on this tree, (157,70,23) on the join. It is not the arrow's glow. The mend is the boss helper's (its trial v3 starts the hold at the swap) and waits for the Builder's word.

The site's own path: every reader of the curve gets 0 when there is no film frame (roomlight.ts, `frameIn`), so nothing of this shows on the live site.

## After the local commit 5eeecc4a (written 2026-12-02T04:07Z)
- Local commit 5eeecc4aff02b9f6dc55c681dc7796233980d8bf on agent/c8s-sky-item8 (parent cb4be3a6). Not pushed. The Builder: it stands as a step; the boss helper's v3 goes in as a second local commit, then clean-copy frame, the critic's two frames, live-site check on that head, then the ask.
- Clean copy: git archive of the head without references/, pipeline/, out/, scorecards/ (870 MB whole, 81 MB so) into /tmp/cc, node_modules linked, the build made fresh there. MEASURED at 960x540: clean copy against the working tree before the commit 7652 0 px, 7668 0 px, 7700 0 px; 7700 against the bare join 0 px.
- Checks on 5eeecc4a (checks52): TSC EXIT 0; "LIVE STILLS hd52 vs base8: 0 px differ in 8 pictures" CMP EXIT 0; unit set "Test Files 36 passed (36)", "Tests 463 passed (463)" VITEST EXIT 0. The old film compare against the set "before" gave 797,936 px in 6 pictures (5600: 325,410; 7000: 472,526; the rest 0): that set was drawn before other helpers' work came into the join. Drawn again against the bare join cb4be3a6 itself: 600 0 px, 5600 0 px, 7000 0 px (y42 vs y43); 7400 0 px against the old set.
- Critic on t13: the arrow does not go dark ahead of the room (its own measure). Asked: 7648 at the film's tier (one arrow) and a fringe of glow by 7660 or the reason. Sent t15 (clean 7652, 7668) and t16 (7648 final tier; one arrow at 8 and 24 samples). Reason for no fringe at 7660, STATED from gold.ts: pale halo with share 0.15 on a ground of 204 lifts it by about 4 to 8 levels. No change proposed.

## 7668: whose the beads and the shadow are (traced 2026-12-02T04:14Z, head 5eeecc4a, probes only, tree restored)
- MEASURED, 960x540, session started on 7279, each against the same frame with nothing hidden (that frame is 0 px to the clean copy still):
  - the boss look's instanced smoke mesh of draw order 40 hidden (`soft` in src/boss/look1/fx.ts, the boss helper's file): 13,334 px differ by more than 3 levels, rows 306 to 427, cols 362 to 590: the beads are gone. Its mate of order 39 (`shade`): 4,589 px, at most 28 levels: the beads' faint ground shade.
  - every THREE.Sprite hidden: 0 px. The furnace sprites of dread.ts are not in this picture.
  - my own group (`beyond`) hidden: 3 px in the beads' box. The beads are not mine.
  - the Submit cap (`boss-button`) hidden: 9,950 px of the shadow's box change; the shadow at the crater's lower right is gone. The cap casts it.
  - my long-shadow term (`ROOM.tall` 0.4, eased in from ARRIVAL + 2 over 30 frames, 0.33 at 7668) set to 0: 53,391 px; the cap's shadow moves from centre (613, 404) to (576, 342), up against the crater's right end and under the cap.
- So: the beads are the boss helper's. The shadow is the cap's own, and how far it lies from the cap is mine (the room's long shadows, in the film since the room round, the same on the join at 7668).
- Decision: I change nothing. The long-shadow term is one value from 7676 to the scene's end and the critic forbids any change from 7700 on; a later start would only move the slide of the shadow. Named to the critic and the Builder for a ruling.

## Cap v3 (the boss helper's patch boss-cap-item8-v3.patch, put in whole in place of v2; written 2026-12-02T04:32Z)
- Cause of the brown Submit button on film frames 7603 to 7644 of the first item 8 commit (5eeecc4a): the film swaps the page's flat Submit button for the boss helper's 3D cap at 7602, and that cap took its own light from the room light, which item 8 holds at 0 until the button comes out at 7644. v2 held the cap's light only from one frame after 7644. v3 holds it from the first frame the cap stands in (7602): `after` is gone from `CAP_HOLD` and from `capHeld` in src/boss/film/cap.ts; four lines of tests/c8s-boss-caphold.test.ts follow it. Both files are the boss helper's; nothing of mine changes in this commit but these notes.
- MEASURED, 960x540, session started on 7279, v3 tree against the v2 stills: 7640, 7643, 7644: 5,161, 5,037, 4,974 px, all in a box rows 461 to 499, cols 407 to 553 (the cap); median there v3 (192,84,24), v2 (146,66,28). 7652, 7668, 7699, 7700, 10238, 10380: 0 px. Against the bare join 7700, 10238, 10380: 0 px. Against the clean copy stills of 5eeecc4a 7652, 7668, 7700: 0 px.
- tsc EXIT 0. Full suite on the v3 tree: "Test Files 2 failed | 327 passed | 9 skipped (338)", "Tests 27 failed | 3482 passed | 40 skipped (3549)", EXIT 1: the standing 27 (26 in tests/config.test.ts on film.maxSeconds, 1 in tests/b-video.test.ts line 80), the same as on the bare join.
- The boss helper's own checks on cb4be3a6 + item 8 + v3 (STATED by it): unit set 331 passed EXIT 0; tsc EXIT 0; live site "SAME 11 files, most that differ in one: 0 px" EXIT 0.
- Known and open, the boss helper's to mend next in its own files: at the swap on 7602 the word and the dark inner rim are thinner on the cap than on the page's button (critic: the white of Submit 719 px at 7601, 513 px at 7603); the cap's green is 85 against the page's 76. Its plan: the page's own button drawn to 7644 and the cap brought in at 7645.
- Open with rulings given after this commit: the cap's shadow on 7645 to 7699 (my long-shadow term, to be eased from 0 at 7645 to its value by 7699) and the foot of 7652 and 7668.

## After the second local commit 054adaa6 (written 2026-12-02T04:41Z)
- Second local commit 054adaa69d26db4e0f72188e44aab5a28ef84a4f on agent/c8s-sky-item8 (parent 5eeecc4a): cap v3. Not pushed.
- Clean copy of 054adaa6 (same method, /tmp/cc, deleted after), MEASURED at 960x540: against the clean copy stills of 5eeecc4a 7652, 7668, 7700: 0 px; against the working tree it was committed from 7603, 7644, 7652, 7668, 7700: 0 px.
- checks53 on 054adaa6: "TSC EXIT 0"; "LIVE STILLS hd53 vs base8: 0 px differ in 8 pictures" CMP EXIT 0; film frames 600, 5600, 7000 against the bare join cb4be3a6 drawn the same way from an archive: "FILM STILLS OUTSIDE THE SCENE y44 vs y45: 0 px differ in 3 pictures" CMPF EXIT 0; unit set (now with tests/c8s-boss-*.test.ts) "Test Files 56 passed (56)", "Tests 533 passed (533)" VITEST EXIT 0.
- Critic on t17 and t18: both traces taken as found; the clean-copy ask met and closed; the shadow not taken as it is on 7645 to 7699. Builder: ease the long-shadow term from 0 at 7645 to its join value by 7699, 0 px from 7700 on; the foot of the frame is page while the room is light (find what the two things are and whose, agree the mend with the camera helper, 0 px before 7645 and from 7700 on), 7652, 7668, 7690, 7700 before and after to the critic with two counts: px changed outside the foot and the shadow, px changed from 7700 on.
- The foot, MEASURED on stills of the item 8 tree: rows of mean light under 70 at the foot: 7645 rows 395 to 539, 7648 396, 7650 397, 7652 398, 7655 399, 7660 412, 7668 470 to 539; none at 7640, 7644, 7676, 7684, 7692, 7699.
- Push, on the Builder's go by id: 054adaa69d26db4e0f72188e44aab5a28ef84a4f pushed as the new branch agent/c8s-sky-item8 (fetch first, no force); read back "054adaa69d26db4e0f72188e44aab5a28ef84a4f refs/heads/agent/c8s-sky-item8", PUSH EXIT 0.
- The foot traced by hiding layers (MEASURED): the flat near-black bar is the page slab's own side wall (the shell's ground, live-site code, not mine to change); the veined strip under it is my far ground. The ground's knocks (14 px at ARRIVAL, 22 px at the split 0.7 s later) move the arena's group and mine but not the page's slab.

## The swap mend (the boss helper's patch boss-swap-mend.patch, applied as sent; written 2026-12-02T05:11Z)
- Two lines in two of the boss helper's files (src/boss/look1/pose.ts, src/pages/step4/index.ts), film only: the page's own flat Submit button is drawn up to 7644 and the 3D cap comes in at 7645, on the change of lens. With it the stand-in colour of cap v3 on 7602 to 7644 no longer shows.
- Word for it: the Builder's go to the boss helper (the page's flat button up to 7644, the cap in at 7645); the critic's "taken at draft, may be committed locally, no push" (STATED by the boss helper in its handover; I did not hear it myself).
- MEASURED by me, 960x540, session started on 7279, the mend's tree against the stills of 054adaa6: 7602, 7603, 7640, 7644: 10,398, 11,321, 11,177, 11,030 px, all in rows 443 to 527, cols 390 to 582 (the button with its rim and shadow); median orange there (191,79,27) with the mend, (192,85,25) before. 7645, 7652, 7700, 10238, 10380: 0 px.
- tsc EXIT 0; unit set "Test Files 56 passed (56)", "Tests 533 passed (533)" VITEST EXIT 0 on the tree with the mend. No test added, changed or removed.
- The boss helper's own checks (STATED by it): 0 px on 7600, 7601, 7645, 7646, 7700, 10238, 10380; unit set 43 files, 331 tests, exit 0; tsc exit 0; live site "SAME 11 files, most that differ in one: 0 px" exit 0.
- Known and open, the join's: across the cut 7644 to 7645 the button goes from the page's (steel rim, bold word) to the cap (no rim, a thinner word). The Builder: the word's weight and the rim across that cut are the boss helper's to measure first; no change asked of the light.

## The shadow ease on 7645 to 7699 (the Builder's order; written 2026-12-02T05:12Z)
- Third local commit before this one: ecd93e865bfdce839cd8726a2d4d729af06ce793 (the swap mend). Not pushed.
- Order: "Ease your long-shadow term from 0 at 7645 to its join value by 7699, so the shadow starts under the cap and stretches as the room drains; from 7700 on 0 px against the join."
- Change: one number pair in src/arena/roomlight.ts, `ROOM.tallIn` [2, 30] to [1, 54], and its comment. The term is 0 at 7645 and 0.4, its join value, at 7699 and after.
- MEASURED, 960x540, three sets drawn in one order from sessions started on 7279, the ease alone against 054adaa6: 7640, 7644: 0 px. 7645: 749 px, at most 14 levels, 84 px over 3 (the term is 0 at 7645 itself and a hair above 0 within that frame's open shutter). 7648: 7,349. 7652: 14,456. 7656: 22,136. 7660: 30,949. 7664: 51,743. 7668: 64,593. 7672: 75,991. 7676: 61,373. 7684: 44,449. 7690: 38,724 (at most 29 levels). 7699, 7700, 10238, 10380: 0 px.
- Said plainly to the critic and the Builder: the ease also changes px on the Submit cap's own orange face, since the term is one shader value (`wjaTall` in src/post/studio.ts, not my file) that also moves where a raised surface looks itself up in the shadow map. 7652: 7,985 face px, at most 25 levels, 4,733 over 3 levels, median unchanged (215,108,42). 7668: 12,006 px, at most 16 levels, median (196,88,26) to (193,86,25). 7690: 4,166 px, at most 4 levels. The join had this on these frames; the term is smaller there now.
- Critic on t20: taken as a step at draft for the ground; not at the bar: at 7668 the shadow is still a patch to one side of the hole, though nearer; 7690 reads the same before and after. Builder: yes, its own local commit, no push; 7690 and the hold past 7700 are his, nothing to change there until his word.
- Test changed, tests/c8s-roomlight.test.ts, the test of the frame after DARK: the bounds `tallIn[0]` at least 2 and `tallIn[1]` from 20 to 40 are replaced by `tallIn[0]` at least 1, the term 0 at ARRIVAL + 1, under half at ARRIVAL + 24, under the whole at ARRIVAL + 54 and the whole at ARRIVAL + 55; its title says the same. None removed.

## The foot of the frame on 7645 to 7699 (the Builder's ruling; written 2026-12-02T05:13Z)
- Local commit before this one: 8bd172957f74a278ea8560ccfcd6b5db7b140a72 (the shadow ease). Not pushed.
- Ruling: "while the room is light the foot of the frame is page; nothing of the dark room or the lava shows before the plates part there... Film only; 0 px before 7645, and 0 px from 7700 on". The way taken with his word: the page's ceramic ground carried past the lower edge on 7645 to 7699 only, gone on the cut at 7700, no lens change, the camera helper told (told; no change asked of it).
- From which frame to which the dark bar was in frame on 054adaa6 (MEASURED, rows with mean light under 70, 960x540): 7645 (rows 395 to 539) to 7673 (rows 528 to 539); at 7674 the mend still changes 2,786 px in rows 534 to 539; nothing from 7675.
- Change, src/arena/beyond.ts only: `BEYOND.sill` (down 700, side 400, over 4, lift 0.2, px) and one plane `sill` with the shell's own ceramic material (shared, not disposed here), its grain laid in page px so it runs on from the page, taking shadows; shown exactly where `bedWhole` is true (the row of 7645 to 7699) and never on the site. `sillHeld` undoes the ground's knock (the wrapper in src/pages/step4/real/index.ts moves the arena's group by (x, -y) and turns it by -roll; the page's slab does not move), so the sill meets the page's edge on every frame.
- MEASURED, 960x540, the foot alone (ease + foot against ease alone, drawn in one order): 7640, 7644: 0 px. 7645: 141,244 px, rows 391 to 539. 7652: 138,482, rows 394 to 539. 7660: 125,350, rows 407 to 539. 7668: 70,912, rows 464 to 539. 7672: 27,868. 7673: 15,845. 7674: 2,786. 7675 to 7700, 10238, 10380: 0 px. 0 px above the first row named at each frame. Px changed by neither mend alone at 7652, 7668, 7690, 7700: 0.
- Critic on t20: the foot taken at draft; row means across the old edge at 7652: 392 (211.1,208.4,204.2), 396 (211.3,208.6,204.4), 535 (207.8,205.1,201.0). One fault, not mine to mend: at 7668 the two plate lines stop in air at row 464 (x about 95 and 828) with 75 rows of plain ground under them. Builder: they are the arena helper's lines to run on; I give it the rows and the lens.
- Test added in tests/c8s-sky.test.ts: the sill's numbers, its material, shown by `bedWhole` only, and `sillHeld` under the wrapper's own move and turn leaves a point where it was (four knocks, three points). None changed or removed.

## After the three local commits to d8eea1ac (written 2026-12-02T05:36Z)
- Local, not pushed, on agent/c8s-sky-item8 above the pushed 054adaa6: ecd93e865bfdce839cd8726a2d4d729af06ce793 (swap mend), 8bd172957f74a278ea8560ccfcd6b5db7b140a72 (shadow ease), d8eea1ac0d41e38255e72f68bd0d53d232242627 (foot).
- Clean copies (archive of each id, /tmp/cc, deleted after), MEASURED at 960x540: d8eea1ac against the draft stills of both mends 7645, 7652, 7668, 7674, 7690, 7700, 10238: 0 px; against the swap mend's tree 7644: 0 px. 8bd17295 against the draft of the ease alone 7652, 7668, 7700: 0 px. ecd93e86 against its working tree 7644, 7645: 0 px.
- checks54 on d8eea1ac: "TSC EXIT 0"; "LIVE STILLS hd54 vs base8: 0 px differ in 8 pictures" CMP EXIT 0; "FILM STILLS OUTSIDE THE SCENE y46 vs y47: 0 px differ in 3 pictures" CMPF EXIT 0; unit set "Test Files 56 passed (56)", "Tests 534 passed (534)" VITEST EXIT 0.
- Full suite on d8eea1ac: "Test Files 2 failed | 327 passed | 9 skipped (338)", "Tests 27 failed | 3483 passed | 40 skipped (3550)", EXIT 1: the standing 27 (26 tests/config.test.ts, 1 tests/b-video.test.ts).

## The long shadows start at the lens cut 7700 (way 1; written 2026-12-02T06:16Z)
- Push before this commit, on the Builder's go by id: d8eea1ac0d41e38255e72f68bd0d53d232242627 to origin agent/c8s-sky-item8 (fetch first, no force, no merge); read back from origin the same id, PUSH EXIT 0. It enters no join by that push (the Builder's word).
- Order (the Builder): one sheet at real size, before and after, on 7676, 7684, 7690, 7700, 7712 and two frames in the hold; (a) whose shadow hangs about 200 px off the cap at 7690 and where its light stands; (b) whose layer tints the cap's face brown-pink in the hold.
- (a) MEASURED at 1920x1080, the Submit cap alone not drawn, the hull drawn: px darker than 0.8 of the ground in rows 660 to 1050, cols 742 to 1482: head 50,962, cap not drawn 8,770. It is the cap's own shadow. STATED from the source: the light is the page's own key light (src/post/look.ts, not mine), and the page's law counts a fifth of a thing's height above 8 px; my term adds to that fifth. The cap stands 469 page px over the floor at 7690 (the boss helper's pose read out). Gap cap centre to shadow centre at 7690: 658 px in the head, 375 px with my term at 0: my term is 283 px of it, 43 in 100. A sentence of mine to the critic said "two thirds"; that is my share of the throw on the page, not of the gap in the picture; corrected to the critic and the Builder. Two figures of that mail had no record and were withdrawn.
- (b) MEASURED at 1920x1080, median of the orange face: 7700 head (170,98,73), the cap's mirror of the room and clear coat off (159,70,19), the cap's own glow off (100,78,70); 7740 (171,102,79), (157,69,19), (108,84,76). The boss helper's layer (src/boss/look1/dread.ts). My veil off: 0 px on the face; my room dim off makes it paler. Nothing of it changed by me.
- First draft (term 0 until the hull lands, whole by 7760): not taken by the critic for 7704 to 7759 (the landed hull without shade, the pillar's shadow shorter). The critic's way by the caster's height needs a line in the look's shadow pass (src/post/studio.ts, not mine): not built.
- Way 1, taken at draft by the Builder as its own local commit, replacing the ease 8bd17295 on 7645 to 7699: `ROOM.tallIn` [1, 54] becomes `ROOM.tallFrom` 56: the term is 0 through 7699 and whole from 7700, a step on the lens cut that is there already. The step reads the frame number, so no shutter sample before 7700 has any of it (a first draft eased over one frame and the late samples of 7699 took part of it: 122,498 px against the step at 7699).
- MEASURED against d8eea1ac, whole frame at 1920x1080: 7645 2,766 px; 7652 54,635; 7655 52,076; 7665 199,634; 7668 236,232; 7675 279,190; 7676 266,841; 7685 271,326; 7695 246,410; 7696 222,778; 7697 216,104; 7698 202,644; 7699 180,907; 7700, 7701, 7702: 0.
- Cap centre to shadow centre at 1920, head to way 1: 7676 390 right 459 down to 164, 335; 7690 404, 519 to 162, 338; 7696 322, 401 to 126, 256; 7699 254, 312 to 107, 203.
- The cap's px move with the term (one number for every caster and receiver in the look's shadow pass). Face median head to way 1; most levels on a face px: 7645 (195,86,25) same, 15; 7655 (225,117,49) to (224,117,49), 17; 7665 (193,86,25) to (190,84,24), 26; 7675 (192,86,25) to (188,84,24), 17; 7685 (192,86,25) to (188,84,24), 10; 7695 (177,91,56) to (173,87,51), 12; 7699 (170,95,68) to (165,90,62), 14. The word: at most 9 levels (7665), its median the same within 1 level. The Builder: taken at draft for this one change; the critic's rule of no px of the cap stands for everything else; if he finds the face a fault by eye on his own view the commit is reverted.
- Allowed at draft by the Builder: the step at the cut (the shadow 203 px under the cap at 7699, 289 px at 7700). Not mine, put by the Builder to the boss helper: the 375 px left at 7690, the lone oval (only the button casts a shadow), the brown-pink face.
- Test changed, tests/c8s-roomlight.test.ts, the test of the frame after DARK: the bounds of the ease (`tallIn[0]` at least 1, the term 0 at ARRIVAL + 1, under half at ARRIVAL + 24, under the whole at ARRIVAL + 54, the whole at ARRIVAL + 55, never falling and no step over a twentieth) are replaced by: the term 0 on every eighth of a frame up to `tallFrom` after ARRIVAL, that frame the first of another row of the lens than the frame before it (which is in the row of ARRIVAL + 1), and the whole there, half a frame later, at FORMED, FIRE and the scene's last frame. Its name is restated to say so. None added or removed.

## The test line for the boss helper's final round one table (written 2026-12-02T06:29Z)
- Local commit before this one: b8d8ccf89d5d6f8c84acda68daac242d2e806acc (way 1), not pushed. Clean copy of it, MEASURED at 1920x1080: 0 px against the draft stills at 7665 and 7699, 0 px against d8eea1ac at 7700. On it: "TSC EXIT 0"; "LIVE STILLS hd55 vs base8: 0 px differ in 8 pictures" CMP EXIT 0; "FILM STILLS OUTSIDE THE SCENE y48 vs y49: 0 px differ in 3 pictures" CMPF EXIT 0; unit set "Test Files 56 passed (56)", "Tests 534 passed (534)" VITEST EXIT 0.
- The boss helper's table, final by the Builder's word (STATED by the boss helper): SWEEP 8088 until 8170, HIT1 8164, SLAM 8217, HIT2 8250, CRAWL 8317. MEASURED in a scratch copy with those frames: my three test files "Tests 1 failed | 65 passed (66)": tests/c8s-sky.test.ts, `expect(boltOf(CUE.SLAM + 40, far).k).toBe(0)`: SLAM + 40 then falls 7 frames after the bolt of HIT2.
- Test changed, tests/c8s-sky.test.ts, the test of the strikes on the beats: that one line reads `CUE.HIT2 + 40` (the Builder: yes). It holds on the table of this tree and on the new one. None added or removed. No source line changed: no frame between 7900 and 8249 is typed in my source files; the bolts follow the cues by name.
- UNKNOWN until drawn on the boss helper's table: whether each moved bolt (8064, 8164, 8217) is in frame and clear of the boss.

## After the test line commit bf45e6b2 (written 2026-12-02T06:50Z)
- Local, not pushed: b8d8ccf89d5d6f8c84acda68daac242d2e806acc (way 1), bf45e6b282927d7d723de9b428c3269f5baa3c94 (the test line). Origin agent/c8s-sky-item8: d8eea1ac0d41e38255e72f68bd0d53d232242627.
- Full suite on bf45e6b2: "Test Files 2 failed | 327 passed | 9 skipped (338)", "Tests 27 failed | 3483 passed | 40 skipped (3550)", EXIT 1: the standing 27 (26 tests/config.test.ts, 1 tests/b-video.test.ts).
- A sentence of mine on t27-7665 ("the px over 10 levels lie along the face's rim") was wrong and withdrawn to the critic and the Builder: MEASURED, of 2,369 such px 277 lie within 3 px of the face's edge and 964 deeper than 20 px.
- The pale band right of the pillar on 8475 to 8515 (the arena helper's finding, the Builder's point 7), MEASURED at 8497, 1920x1080, median in cols 1150 to 1200, rows 384 to 412: head (122,126,132); long-shadow term 0 the same; key light off (65,65,66); the open floor at left (127,133,143). It is a strip of floor at the floor's ordinary lit level between the pillar's shadow and a heaved plate's dark side, not an added light and not the long-shadow term. Nothing changed; put to the Builder.
- Wiring's red on its draft base de41714c, tests/c8s-sky.test.ts line 188 (scratch copy only): before "Tests 1 failed | 42 passed (43)" EXIT 1 with my branch laid on the base; cause: with the film-only lengths off the fight helper's figure is still posed from ARMS on (42 px from 598,438 at 9667) and the bolt's guard passes over that place; with the lengths on no figure is posed there. After, with the one line `filmLengthsOn` at the top of the test file: "Tests 43 passed (43)" EXIT 0. The line cannot stand on this branch (tests/lib/film-lengths.ts is on the base only); it goes in at the join; the Builder is asked who lays it in.

## Stripes on the floor right of the lying arrow, 8516 to 8682 (2026-12-02T07:37Z)
Cause MEASURED: the soot ribbon of src/cursor/act/trail.ts (not my file), one run of 15 points, frames 8191 to 8206, 25.8 px long, 26 px wide. The stripes are its grit term (line 69). Grit held at 1 in scratch: stripes gone, 2,966 px differ over 6 levels at 960 on 8682 inside (365,323) to (485,399). Trail hidden: 3,041 px in the same box. Key colour 0: trail on against trail off 0 px over 6 levels. Not a shadow, not the sky. Nothing of mine changed. Sheet w14 sent to the critic and the Builder. Scratch test tests/zz-trail.test.ts deleted.
Push on the Builder's word: bf45e6b2 to origin agent/c8s-sky-item8, PUSH EXIT 0, read-back bf45e6b2.

## The pale face on 7650 to 7656, whose it is (2026-12-02T08:02Z)
- Clean copy of bf45e6b2 (archive, /tmp/cc, deleted after), hd, draft setting, session started on 7279. Median of the Submit button's orange face: 7640 (192,79,27), 7644 (191,79,27), 7645 (194,86,25), 7648 (199,92,30), 7650 (205,99,35), 7652 (214,108,42), 7654 (224,119,50), 7655 (254,172,80) on the face mask of the probe below, 7656 (218,91,26), 7660 (191,85,25), 7665 (190,84,24). Working tree against the clean copy on 7650, 7652, 7654, 7655, 7656: 0 px.
- Scratch probes (uncommitted, reverted): the boss fx glow before the launch not drawn (src/boss/look1/fx.ts line 468): face median (193,85,24), (193,85,24), (192,85,24) on 7650, 7652, 7654; 0 px on 7655 and 7656. Its launch flash and lamp not drawn (lines 492, 493): 0 px on 7650 to 7654; face median (191,85,25) on 7655 and on 7656. My whole room light off (day): face median within 3 levels of the head on all five frames; most on a face px 3, 5, 6, 7, 9 levels.
- So the pale face and the flash are the boss helper's forming effect, not the sky's light. Sheet x2 sent to the Builder with the question. Nothing changed.
- Three ways for the soot ribbon's grit sent to the resume helper (the owner of the mend) on the Builder's word.
- Own stills deleted: 510 MB freed before these draws.
- The critic on sheet w14 (stripes): the cause taken as proven, its own count the same (2,966 px, 0 outside the box); the after tile not taken as a look; a sentence of mine ("one straight edge on its left") corrected and withdrawn: that edge is a pale see-through strip from the bank's corner, in both tiles alike.
- The Builder on the pale face: by these probes the glow and the flash are no bar to b8d8ccf8 and bf45e6b2; the ruling on the look is his and still open; nothing changes in fx.ts yet. The three line numbers and the measures sent to the boss helper.
- This commit is the document only: no source or test line, so no frame of the film or of the live site changes with it.

## Round three: the far bolt over the near smoke (scratch, not committed; written 2026-12-02T09:02Z)

- Fault: on 9558 to 9566 the far bolt and its foot flare paint over the arena's smoke column (order 32 and 33 against the column's 11.4, no depth write on the smoke).
- Decision: a guard that moves the bolt off the columns was tried and dropped. MEASURED: on 9438 9 of 77 places pass the standing guards, on 9558 1 of 63; the guard (0.055 + 0.02 of the picture's height off a column's line) refuses all of them, so the bolt is lost.
- Decision: draft instead draws a far bolt and its foot under the columns from STAGE2 on (orders 11.3, 11.35; own numbers BEYOND.bolt.behind). MEASURED hd: 9438 6,732 px, 9558 74,778 px, 9566 53,173 px differ; at 960: 7819, 8226, 8928, 9108, 9667, 9745 0 px; 9148 6; 9258 26; 9350 85.
- Not mended: the pale oval (deck.patch) with its clean edge on 9438; the foot ball at the horizon on 9438 (landing flashes, with the Builder).
- Sheet z3 with the critic; no commit without its "taken".

## The oval (the sky's lit patch) and the critic's ruling on z3 (written 2026-12-02T09:25Z)

- Critic on z3: "TAKEN AS A STEP, for a LOCAL commit of the draw order only". Builder: the order change stays scratch until he has seen z3. Decision: not committed.
- Oval draft (scratch, softP.py): the capped light of the patch is multiplied by smoothstep(0.15, 0.9, pr); the flare at FIRE untouched. Chosen of three tried on 9438 at 1920 (0.15/0.9, 0.05/0.9, 0.15/1.0) by eye: 0.05 keeps a seen edge, 1.0 is smaller.
- MEASURED at 960, px that differ / over 20 levels: 8178 18,697/2,348; 8747 22,592/1,431; 8928 38,790/13,048; 9148 35,476/18,844; 9258 23,234/4,578; 9350 21,376/8,961; 9438 24,153/16,096; 9558 19,317/8,167; near bolts 8774 41,547/8,079; 8810 39,221/3,155; 8846 31,119/10,390; 0 px on 7819, 8064, 8088, 8226, 8250, 8868, 9108, 9667, 9745.
- MEASURED: no far bolt live on 7819, 8064, 8088, 8226, 8250, 8868, 9108 on this head. 8064 and 8088: 0 of 55 and 0 of 71 places pass; 21 and 24 with the boss's body guard off. 7819 and 9108: UNKNOWN why.
- Sheet z5 (oval, every bolt) with the Builder; z6a to z6c (whole frames at 960) with the critic. Arena helper asked for its yes on a column lit from behind (critic's a).

## The second strike 9558 to 9566 and the far-strike reading (written 2026-12-02T09:36Z)

- Builder: YES to hand far-strike.patch (farStrikeNow in roomlight.ts, set from beyond.ts) to the arena helper for its trial; scratch on both sides. Handed. Arena helper builds the column lit from behind in its own shader after its owed work.
- Critic on z6: the second strike below the bar (a thread in the smoke). Builder: draw it with the weight of the 9438 bolt, scratch, sheet to the critic first.
- Decision: draft throughP.py draws the far bolt a second time at order 32 over the smoke, faded out downward between 0.8 and 0.3 of its height (ways tried: whole bolt at 0.3 and 0.6 strength, which showed the bolt in front of the column all the way down and was dropped; fades 0.5 to 0.9 and 0.2 to 0.9 at 0.7). MEASURED at 960: 9558 8,687 px differ, 1,777 over 20; 9566 4,014, 847 over 20.
- MEASURED: 7819 all 48 far places above the picture; 9108 0 of 57 pass (5 with the body guard off). On 9558 the lived-figure guard refuses 9 places that pass otherwise (1 passes with it, 10 without).
- STATED from code: the bolt's width is in picture px (10 of 1080), the same on 9438 and 9558.
- Sheets z7a, z7b with the critic. Nothing committed.

## The order change committed; the second strike's second draft (written 2026-12-02T09:52Z)

- Builder viewed z3: "the order change ... is right; commit it locally as a step, do not push." Committed d74a1822 (beyond.ts, one test added in tests/c8s-sky.test.ts). tsc EXIT 0; my two files 44 passed, exit 0. Clean copies ada8c04b against d74a1822 at 960: 8928 0 px; 9438 1,669 (2 over 20); 9558 18,397 (6,246 over 20). Full suite and live frames check not run on it.
- Slip noted: a still drawn in another session order differs from a clean copy by history (8928: 2,536 px, most 18 levels, x 563 to 959, y 210 to 313, away from the bolt); compare only stills drawn in the same session order.
- Second draft of the FALL strike (fallP.py, scratch on d74a1822): taper [2.25, 0.75], branches 1.5; over-smoke copy fading between 0.65 and 0.33 of the height; cloud light soft (0.3 to 1), 0.6 radius, first frame only. Sheets z9a, z9b, z9c with the critic. My own reading: the cloud light first frame only leaves the bolt bright under a dark cloud on 9559, 9560; asked the critic.

## 2026-12-02 10:11Z the strike of FALL: taper and fade committed locally; the two skies; the disk
- DECIDED: the committed copy over the smoke is for the FALL strike only (its own table line carries taper [2.25, 0.75], forks 1.5, through [0.33, 0.65]); the scratch patch had it on every far bolt from STAGE2 on, and only 9558 to 9568 were shown, so the commit is narrowed to what was viewed. Local commit 79c0f4663372babbd9ae27aecf305ee28cae19f5 over d74a1822, not pushed. TSC EXIT 0; my two test files 45 passed, exit 0.
- TEST CHANGED (mine, tests/c8s-sky.test.ts): the line "one strike carries a taper or a tail" is split in two: one strike carries a tail; the strikes with a taper are FALL and POWERUP. One test added for the FALL strike.
- NOT DONE: the clean-copy frame of 79c0f466 (the disk filled during the draw: a dead repack file tmp_pack_Hr1ZH9 of 1,454,948,352 bytes in the shared git folder, born 10:04:00Z; not mine to delete; mailed the Builder, asked his word and gc.auto 0). I freed only my two clean copies and three stills (1 MB to 180 MB).
- THE TWO SKIES: one sky, two lens directions (144 degrees, 6 down, 60 degree lens on 9556, 9557; 125 degrees, 18 down, 46 degree lens from 9558). The warm band (toward 2.2 rad = 126.1 degrees, band 0.007) peaks at rows 240 to 260 on 9557 (205,141,120) and rows 120 to 140 on 9567 (198,139,122), column x 900 to 960. SLIP: my first line gave the lens's eye-level rows (221, 64) as the sky's horizon; the dome is centred under the eye at floor height, so its horizon lies lower. Corrected in a second mail two minutes later. Rule for me: check a computed row against the picture before sending it.
- Draft z10 (scratch, not committed): cloud lit on every lit frame with soft fall-off, stroke dying 1 / 0.7 / 0.5 (white px 576, 403, 269), one branch gone on the third frame, second flash down to the waist (378, 403 white px). Cloud p95 on 9560 164 against 183 on the head (the cloud follows the stroke). Sent to the critic as z10a, z10b, z10c.

## 2026-12-02 10:35Z the disk mended on the Builder's word; 79c0f466 checked; the foot
- On the Builder's word (3:13 AM MT): removed ONLY /home/user/workspace/wjae/.git/objects/pack/tmp_pack_Hr1ZH9 (no live git process, last write 10:04:57Z) and set gc.auto 0 in that clone (undo: --unset gc.auto). count-objects there: garbage 0. Free 1 MB to 1,564 MB. Only my tree has commits in that git folder since November 30, so the repack was most likely begun by my own commit (not proven).
- 79c0f466 checked from clean copies against d74a1822 (preview 960): 0 px on 7279, 8747, 9438, 9556, 9557, 9561 to 9564, 9567, 9568; 9558 11,792 / 2,781 over 20; 9559 11,753 / 2,786; 9560 11,567 / 2,776; 9565 6,455 / 1,537; 9566 6,519 / 1,513; 0 px outside the sky box. Sheet z11 to the Builder.
- Probe (scratch): the strike of FALL (n 10) lands at page (960, -1560, -80), picture (795, 191) of 960 x 540 (ground height at row 169), top at height 597 above row 0; eye at page (1328, 916), height 352. With the near smoke hidden a white ball stands at the foot (the landed flare, on the head already). Nothing stands there. Sheet z12 to the Builder.
- Critic on z10: dying stroke, second flash to the waist and the cloud's timing TAKEN AT DRAFT (local commit allowed; the Builder said nothing more is committed on it, so nothing is). Below the bar: falls on the cut; lights nothing; second flash two frames alike. Its NEXT: first lit frame 9562 or later unless tied to a blow (it is tied to cue FALL, 9558, the boss falls through the middle slab: put to the Builder, both variants drawn); second flash 1 then 0.5; pale rim on the column's edge (arena) and the ridge under it; white down to row 150.
- DECIDED for the next draft (scratch patch strikeP.py over 79c0f466, way-gated): a flat disc of pale light on the far ground at the foot (G: radius 520, strength 0.12), drawn behind the near smoke and depth tested, no ball; a pale light on my far plates from the strike's place (R: strength, reach); through per frame (T, T2); second flash 1 then 0.5 (L2, W2). First try R 0.3 / 1200 made the plates read as white paper blocks across the whole ridge: dropped to 0.15 / 800.
- MEASURED on the first try: on his near-black shapes, 3 px in from their edge, at most 6 px change by 1 (9558); the change at his edges is the picture's own blur of the lit ground behind him.

## Draft z13 (10:56Z), scratch only, nothing committed
- yhN: strike on 9558 with stroke dying, second flash 1 then 0.5, ground light G 520/0.12, plates light R 0.15/800. yhP: the same with FALL after 4 (first lit frame 9562) and the head's landed flare off for strike 10 (noballP.py, way part B:0).
- Finding: with after 4 the strike picks another ring point (the lens of its first frame chooses it), the foot stands in the open left of the near column at picture (752, 177), and the head's landed flare shows there as a white ball (662 white px in x 700..790, y 170..260 on 9562). Switched off in the draft: 125 px left, the stroke's own end.
- Finding: the head's flash lifts the whole frame by about 5 to 6 in the mean on lit frames (room stroke and sky flash), him included (near-black px of his change by at most 5).
- Decision: send both timings as z13a, z13b; timing is the Builder's to rule (FALL 9558 is the cue of the fall).

## Rulings and draft z14 (11:35Z)
- Critic on z13: second flash 1 then 0.5, white lower, ball off taken at draft; ground and plates light not taken; wants foot on the ground, flat streak, 6 px wide to row 150, column rim.
- Builder 4:23 AM MT: strike on 9562 taken at draft, local commit of that state allowed, no push. Wants: foot meets the ground with a small hard burst; a cold rim from the stroke's own side on him, the machine's upper edges, the near column's left flank; falls off with distance; no even lift.
- Findings: the far feet stand at height -80 on rings up to 2100; the far ground (bed) lies at -270 and is a square of half side 2600, so from a high lens a foot at -80 stands in the air above the far line. Foot at bed height on ring 2500 meets the ground at picture (760, 202) on 9562 and passes the guards; ring 2100 at bed height fails the figure guard (too near him).
- Draft z14 (scratch): foot on the bed at ring 2500 (U), landed flare made a flat streak (BS 200 wide, 16 times wider than high, B 2 then 1), the hard core of the "answer" burst at 160 wide (A), a point light at the stroke's place, height 300, strength 5 at the page's middle, falling by the square of the distance (K), the room's even stroke off on this strike (E 0), taper tip 1.
- Decision: the point light is my own object in beyond.ts (as the lamp and the rim are); it touches no other helper's file. The near smoke column is unlit by it: arena helper's layer.
- Full suite on 79c0f466: 27 failed (26 config, 1 b-video, the standing ones), 3485 passed, 40 skipped, EXIT 1. Live frames check on 79c0f466: 0 px in 8 pictures.
- Local commit (11:38Z) on the Builder's word of 4:23 AM MT: FALL after 4, life table (glow, wide, lost, through, again, cloud, ball 0). One test added in tests/c8s-sky.test.ts ("the strike of FALL falls four frames after the cut and dies while it burns"); none changed or removed. Left out of it: the ground light and plates light of z13 (not taken), the foot on the ground, the streak and the light of z14 (unruled).

## z16 scratch draft (5:38 AM MT, 2026-12-02T12:38Z)
- Decided: the stroke of FALL is mirrored (LN:1, adds pi to its turn) so it stands in open sky left of the near column on 9562 to 9564; the second drawing over the smoke (through) is off for it (TH:0). Reason: the health bar and figure guards allow far feet only at picture x 684 to 779, so the foot cannot move clear; the lean can.
- Decided: no lamp on other helpers' materials; the edge light is my own full-screen layer from a nested depth draw (X part), first flash only.
- Decided: room stroke 0 for FALL (E:0); foot pool B 0.8:0.4, shape BS 110:6:3:0.02; foot burst C 80:3:0.375:0.08:6; taper TP 2.6:2.3; foot U -270 ring 2500.
- Sheets z16 A, B, C sent to the critic 5:36, 5:37 and to the Builder 5:39 AM MT. B's BEFORE is the committed head (ykN).
- Arena patch far-strike-z16-on-cb4be3a6.patch, sha256 begins 97df80f9e5278aa8, sent 5:38; way default under global __skyWay.
- Measures in the mails (meas16.py, m16b.py, m16c.py). Own reading: rims thin, spikes read as a blob, pool about 30 px.
- Foot probe (5:45 AM MT): z17P.py = z16P.py with spike turns 0.40, 1.22, 1.95, 2.78 rad, lengths 0.8, 0.55, 0.7, 0.6 and a thinness part C[5]. Candidate for the next round: B:0.35:0.2 and C:80:3:0.22:0.06:6:0.35 (stills yoD 9562, 9563): reads as three fingers up and out, not a blob. Thinness below 0.7 changes little (the film's three samples a frame smear it).

## z18 scratch draft (6:16 AM MT, 2026-12-02T13:16Z)
- Critic on z16 (5:47): stroke's place, lean and foot on the ground TAKEN (local commit allowed, but the Builder holds it for his own view); edge light, foot's look, second flash NOT TAKEN. Builder 5:52: disk command is df -BM --output=avail,target /home/user/workspace | tail -1, no draw under 850; taper stays 2.3; no commit before his word.
- Disk: 329 MB freed at 5:52 (send/, v, d0..d3, scan, stills ycA yhA yhN yhP yhY ymL1 yoB).
- Arena: tests patch far-strike-z16-tests-on-cb4be3a6.patch (sha256 b2da64e1e3bd7e92) sent 5:53.
- z18P.py = z17P.py plus: edge band (falls inward, XF part: on, facing from, facing to, light's height over the foot, band power, dark-face floor, lens distance at which the band is full), XA strengths per age, white sparks (SP), stroke's soft end (EN, uEnds on the bolt's shader, second flash only), glow in the column (GL), name smokeGlow.
- Way sent as z18: U:-270:2500|E:0|TP:2.6:2.3|LN:1|TH:0|BS:260:4:3:0.02|B:0.45:0.22:0|C:80:3:0.22:0.06:6:0.35|SP:120:2.5|EN:0:110|GL:220:0.9:0:220|XA:1:0.5:0.25|X:3.6:8:3600:0.03:400:1:1300|XF:1:-0.5:0.1:500:1:0.35:900. Stills yrJ (13 frames), ysJ (9569, 9570 with the softer glow), yrH0 (without the edge light).
- Sheets z18 A, B, C to the critic 6:15 and the Builder 6:16.
- Own reading: far ridge strongest (maybe too blue), spikes of the machine modest, pool a flat streak, white sparks small, glow on 9569 a white ball.

## z19 (scratch, 7:00 AM MT, 2026-12-02T14:00Z), on 9c5c93a3, uncommitted

Asked by the critic on z18 (a to g) under the Builder's 5:52 point 3. Decisions:

- Edge shader is now one law, light at a pixel = rim + face lift. Rim as in z18 (band falling inward, facing test), strength falls with distance from the stroke by a plain power (XS[1]) and is scaled on low things (XT[3], 0.6 below 40 units of height, full above 120), so the ridge and the plates carry a weaker edge than the machine.
- Face lift (XL k:from:to:power): the stroke stands behind everything the lens sees, so a true light direction lights no face. The lift tests the face against a direction swung toward the picture's side on which the stroke stands (XW swing 0.8, soft 0.03): faces that look sideways at the stroke lift. On low things the lift is 0.3 of full (XT[2]), which keeps the Builder's bound of 8 levels on plate faces and 3 on the floor. The critic's 10 to 15 on plate faces is NOT built; the Builder rules.
- Darker pixels: cause is the page's own sharpening in src/post/post.ts (SHARPEN 0.4, own 4, sides 2, corners 1 over 16), which lowers a pixel whose neighbours rise. Not edited. Cancelled by a skirt: two rings of pixels outside a lit edge take a share of the neighbours' rise (XS[0] ring one, XS[2] ring two), worked in square roots of the seen colour so pale ground takes more. A remainder stays where a see-through thing is drawn after my layer and paints over it.
- Sky patch (PT down:soft:onPath): middle rides the stroke's own fine path at a share of its length (0.2), not the straight line from top to foot; soft law, no threshold ring.
- 9569: white ball out; glow follows the stroke's line (GL dx -30), narrow (0.15), strength 0.22 so it stays under the smoke's lit rim (170 measured).
- Sparks: white dashes on 9563 only (SP fade 1); on 9564 and 9565 they read as smudges and are out.
- Rim band power 0.5 (XF[4]) for breadth on him and the machine.
- The pale see-through panels near the machine: likely the furrow's glass in src/arena/wounds (paneStuff, index.ts line 566, or the standing shards); read, not proven. Not mine.
- 7:20 AM MT (14:20Z): z19 final scratch way in /tmp/sess/way-z19.txt; stills K/zdA, K/zdN (13 frames each). Light shut off on anything paler than 0.85 to 0.93 of white (his face). Skirt raised on pale ground (1 + 1.5 x seen lightness). Measured on 9562: darker px 63 (z18 1,844); ridge edge median 25; machine top 18.8 in 100 lit, median 27; his 255 px 158 to 157 (one px by one level, the sharpening). Builder 6:57: hold the bound of 8 on plate faces; the critic tells him if too dark. Sheets z19a to z19e to the critic 7:20.

## z20 (scratch, 7:31 AM MT, 2026-12-02T14:31Z), on 9c5c93a3, uncommitted

Critic 7:22 on z19: taken at draft the edge light's breadth on machine and gun, darker px, soft end on 9569; not taken the foot on 9562; ask b of z18 withdrawn; 7:25: its allowance of a local commit withdrawn, the Builder's order stands. Asked a (foot: band out, uneven splash at most 20 px, half on 9563, none after) and b (lit cloud: broken edge or dimmer).
- Foot: pool off (B 0:0:0); burst is a splash law (CS sizes per age 1, 0.5; radius varies with the angle by three fixed sines; no rays), seen on ages 0 and 1 only; white sparks out.
- Lit cloud: soft law now light = falloff from the stroke (Gaussian whose radius varies with the angle by two fixed sines) times the cloud's own texture; strength 0.5 (PT[1]) so only the middle reaches the sky's cap.
- Way in /tmp/sess/way-z20.txt (without the edge light; add the E part of way-z19.txt for the edge light). Stills K/zgN (7279, 9562 to 9564). Sheet z20a to the critic 7:33.
- Answer to the critic's c: 9c5c93a3 does not hold z16's place; scratch by the Builder's order.

## z21 (scratch, 7:37 AM MT, 2026-12-02T14:37Z), on 9c5c93a3, uncommitted

Critic 7:32: foot and lit cloud taken at draft; asked one sheet with z16 + z19 + z20 together above the committed head for the Builder's view; no more work on this stroke until his word. Way in /tmp/sess/way-z21.txt; stills K/zhA (7279, 9561 to 9566, 9569, 9570). Sheets z21a, z21b to the Builder and the critic 7:37.
- Found: the new cloud law changes the sky's fading glow on 9565 and 9566 against the head (worst 13 and 7 levels). Named to both. If ruled out: hold the soft law to ages 0 to 2.
- At the commit: numbers on the FALL line; guard so the edge light's own depth draw runs on the film path only; reword the old FALL test; drop through for FALL; then one frame from a clean copy.
- Critic 7:48 AM MT (14:48Z) on z21 A and B: taken at draft as the joined proof of z16, z19, z20; nothing new asked; no commit before the Builder's word. Its faults: thin pale blue plate outlines on the ridge right of the column (90 pale cool px against 0 on the head); foot a small dab; the sky change on 9565, 9566 let stand and told to the Builder; the lens leap between 9562 and 9563 is not mine.

## The stroke of FALL committed on the Builder's word of 7:50 AM MT (written 2026-12-02T15:06Z)

- The Builder viewed z21a: taken at draft with the three parts together, place and lean (z16), edge light (z19), foot and lit cloud (z20). The second flash on 9569, 9570 stands on the critic's word alone; he has not viewed it. Commit locally, no push.
- His rulings. 9565 and 9566: the sky above y 130 may differ from the head as measured (worst 13 and 7 levels), below it nothing over 1 level. Edge light: lit bands under 9 px broad along plate edges count as edges, not faces; px over 8 levels in patches broader than 9 px at most 4 in 100 of the plates' box; his own box within 3 levels of the head; the bands' peak add on 9562 goes to him as it is and he writes it down as the cap; the look is not changed to meet a figure. After this commit: the edge light draws hard white outlines on two see-through things (x 105 to 120, y 440 to 590, owner to be found; the pale panel x 470 to 550, y 330 to 520), to be left out or held to a quarter. Owed: the near gun's broad pale faces on 9563.
- What the commit holds. All of the stroke's own numbers stand in `far` on the FALL line of `BEYOND.bolt.at`, with the one note over it: its foot's ring and depth (2500, -270: on the far ground, which lies at -270), the lean (pi added to the turn after the place is found), nothing of its flash in the room's light (room 0), the lit cloud's middle on the trunk 0.2 of the way down and its soft law at 0.5, the dab at the foot (frames 9562 and 9563), the trunk's soft end and the glow in the smoke on the second flash, and the edge light with its timing (1, 0.5, 0.25 on 9562 to 9564). Taper [2.6, 2.3].
- Removed: the second drawing of the stroke over the smoke (`through` on the FALL line, the two `through` lists in its life, the mesh boltThrough, the uniform uThrough). No strike used it any more once the stroke stands clear of the column. The trunk's fade by height is kept in the shader under the name uEnds for the soft end.
- Scratch parts left out because they draw nothing: the pool's own shape and strength (the landed flash of this strike is off by `ball` 0, as on the head), the white sparks, the rays of the burst, the views of heights and edges used for finding faults.
- `lands` reads `called.z < 0` in place of `called.z === bo.under`: a foot of its own depth lands too; every other foot is at `under` or at 0 and above.
- The edge light is drawn only inside `if (frame !== null && lone && lands && bolt.visible && glows > 0)`: outside the film `boltOf` gives no strike and `frame` is null, so its own draw of the scene (one call of renderer.render in the file, inside edge.onBeforeRender, shut against itself by `peeking`) never runs on the live site.
- Changed against the scratch: the loop that looks for an edge runs to 40 px in place of 20. The band is 16 px of a picture 1080 high, so 32 px at 2160; at 20 it would have been cut there. No px changes at 960 by it.
- STATED, not mended: the lean is added after `framed` has tested the trunk's way, so the guards (bar, figure, boss) have tested the unleaned way. On 9562 to 9564 and 9569, 9570 the leaned stroke stands in open sky left of the column (sheets z16, z21).
- MEASURED at 960, the tree with the named numbers against the scratch stills of z21 (K/zhA), one session, frames in film order: 0 px on 9561, 9562, 9563, 9564, 9565, 9566, 9569, 9570. 7279 drawn first in its session: 0 px against z21 and against the head 9c5c93a3. 7279 drawn last in a session, after 9561: 30,504 px differ, worst 59 levels; a still depends on what was drawn before it in the session, as noted before; UNKNOWN whether the head does the same in that order.
- MEASURED on 9562, edge light on against off (K/zhA, K/zgN), mean of the three channels: plates' box (x 520 to 640, y 250 to 330) 30.4 px in 100 over 8 levels, peak add 83 (102 on the blue channel alone), median of those px 18. Px over 8 that survive an opening by a 9 by 9 square: 5.8 in 100 of the box on 9562, 2.0 on 9563. The critic's own count on its sheet was 3.1 and 0.8; its method is UNKNOWN to me and mine does not give its figure.
- Tests, tests/c8s-sky.test.ts. Changed: the test titled "the strike of FALL, which lands behind a near column of smoke, is thick at the cloud and thins to its end, and is drawn once more over the smoke's thin top, fading out downward to the column's waist; no other strike is drawn twice" is now "the strike of FALL, which stands far out on the ground left of a near column of smoke, is thick from the cloud to its end and is drawn once: no strike is drawn a second time over the smoke" (taper [2.6, 2.3]; no strike has `through`; the source holds no boltThrough or uThrough). Changed: in the test of the far strikes under a low lens a strike with a place of its own is held to its own ring and depth. Changed: the test of the landed flash reads the new `lands` line. Removed: the four lines on `life.through` in the test of the stroke's life. Added: "the strike of FALL has a place and lights of its own".
- NOT DONE at this commit: the frame from a clean copy (next); a draw at 1920 or 3840; the full suite and the live frames check (before any push); the two see-through things; the gun's faces on 9563.

## The legs out of the edge band, committed on the Builder's word of 9:48 AM MT (written 2026-12-02T16:51Z)

- The Builder 9:48 AM MT: "z24a (the legs out of the band): taken. Make it a LOCAL commit; nothing pushed." The critic 9:12 AM MT took it at draft and closed its item 3 for the near leg with the legs out.
- Finding behind it (MEASURED at draft and review): the machine's legs are flung through the shutter, so each of the shutter's samples whitens its own edge of a leg and the samples add up to a pale striped wash some 12 px wide at review. A build that held the band to a quarter (R2, z25) was dropped on the Builder's word of 8:45.
- Naming correction: what my earlier sheets called the "near gun" and the "far gun" are the machine's legs 2 and 3 (things named thigh.N, shin.N, foot.N under boss-look1, src/boss/look1/dread.ts).
- What the commit holds, all on the FALL line under `edge`: `none: ['thigh', 'shin', 'foot']` (the names, up to their dot, of the things that take none of the edge light; all four legs), `same: 0.004` (how near in depth a px must be to be theirs), `layer: 30` (the layer they are drawn on for that reading and taken off again in the same call). A second depth target `edgeNone` and a material `noneMat` that writes no colour. The second call of renderer.render in the file stands inside edge.onBeforeRender, film path only, as the first.
- STATED fault kept: the legs are found by the boss helper's names. A rename there would silently bring the band back onto them.
- The dispose fault of 9d78fd1f is mended here: dabMat, glowMat, edgeMat, noneMat, the three geometries of footDab, smokeGlow, edge and the two targets with their depth textures are disposed. Not drawn or tested: dispose is not reached by a film frame.
- MEASURED at 960, draft, my count (px over 8 levels against the edge light off that survive an opening by a 9 by 9 square, in 100 of the box), boxes far plates / machine / leg 2 ("near gun") / leg 3 ("far gun"): 9562: 5.4 / 5.1 / 6.4 / 4.1 (9d78fd1f: 5.8 / 10.2 / 16.8 / 8.0); 9563: 2.0 / 5.1 / 2.4 / 8.3; 9564: 0.0 / 5.0 / 0.0 / 2.9. His own box mean 123.57, 114.67, 105.95 on the three frames, equal to 9d78fd1f.
- Test changed, tests/c8s-sky.test.ts, in "the strike of FALL has a place and lights of its own ...": the count of `renderer.render(scene, camera)` in src/arena/beyond.ts is 2, was 1 (the second is the legs' depth reading).
- Not mine by the Builder's word of 9:48: the white hairlines on leg 1 (the boss helper mends its leg).

## The leaned way in the guard, its own local commit (written 2026-12-02T16:59Z)

- The Builder 8:15 AM MT, point 4: the leaned case into the guard's test before any push ask. Decision (mine, said to the Builder at 9:57 AM MT): its own local commit, so that it can be left out of a join by itself.
- The fault: `framed` tested the stroke's way at the unleaned turn, while the stroke of FALL is drawn at `called.turn + lone.lean`. Mend: `framed` takes an optional `lean` (0 for every other strike) and tests `channelOf(n, fx, fy, at.z, turn + lean, lo)`; the far search passes `lone ? lone.lean : 0`. The turn it returns is still the unleaned one, and the drawing adds the lean as before.
- MEASURED in a test that runs the film's own stage to 9562: view there boss (829, 544), arrow (1373.6, 271.8); figure present on all five frames the stroke is drawn in (9562, 9563, 9564, 9569, 9570); the guard passes the leaned way; the place found with the lean in the search equals the place found without it to the last digit (x 796.4921769246421, y -1954.6473080965088, z -270, turn 3.326934027498314, top 613.2039642333984). So no picture changes by it; no frame was drawn for it.
- Tests, tests/c8s-sky.test.ts. New: "the strike of FALL is kept off the health bar, the boss, the arrow and the fighting figure the way it is drawn, leaning the other way: ...". Changed: in "under a low lens of the film draws a bolt only as far lightning ..." the call of `framed` passes the strike's lean (`lone ? lone.lean : 0`), since under that test's made-up view the leaned search finds another place than the unleaned one, and the test's claim is that `boltOf` returns what `framed` passes.

## The order fault: trace and mend, committed on the Builder's word of 10:00 AM MT (written 2026-12-02T17:02Z)

All measures: preview 960x540, draft, px that differ on any channel, on 9d78fd1f unless said.
- The fault: a still depends on what its session drew before it. 7279 after 9562 against 7279 first: 28,071 px, 9,882 over 8 levels, worst 20, x 0..959, y 236..340. 7279 after 9900: 103,093 px, 96,192 over 8, worst 189. 7600 after 9900: 518,343 px of 518,400, worst 193 (the whole page dark, the Submit button dark brown). 7600 after 9562: 22,860 px, 867 over 8, worst 67 (an orange streak on the day page). My earlier figure of 30,503 px on 7279 was the 28,071 plus 2,436 px (worst 59, x 396..770, y 231..313) that came after the six emitter lamps had been hidden once and shown again in a probe; a plain repeat of 7279 gave 0 px. Likely the hiding itself (STATED, not proven); not chased before Thursday by the Builder's word.
- Not the owner: hiding the groups beyond, arena, boss-look1, finish, warm-up before the redraw leaves the same 28,071 px. The visible objects and lights are equal in both orders; the emitter list at 7279 is empty in both.
- What it is: the compiled uniforms of the page slab's side wall (drawn with the shell's shared ceramic) read lavaUnder 0.897, lavaDull 1, lavaFill 0.1, lavaBounceK (1.43, 1.1) at 7279 after 9562 and are absent at 7279 drawn first.
- Owners (STATED from the source, told to both and to the Builder 9:43 and 9:44 AM MT): src/boss/look1/kit.ts 357 and 369 (the boss's kit patches the shell's own shared ceramic in place with the lava's under-light); src/arena/lava/index.ts (the values are written only when the arena is posed with a view: zeroed at 1905 to 1913, set near 2079 to 2084 and 2272); src/arena/finish.ts 289 (room.beam, put back to 1 only in dispose). The Builder 10:00 AM MT: the owners' files stay as they are before Thursday; after Thursday it is mended at the owners.
- Where it bites: frames where the arena is not posed, 7279 to 7643 by my draws. From ARRIVAL on, drawn straight after 9900 against ascending order: 7670, 7695, 10080: 0 px; 8240: 55 px, worst 3 (not traced). In the film's ascending order: 7279 after 10100 or 10300: 0 px; 10100 after 9562: 0 px; Decision's 10437, 10452, 10467 after 10370, after 9562 then 10422, after 9562, after 9900, after 10436: 0 px against a session begun on 10437. My 9:07 Decision draw was flawed (its fresh session began on a boss-unit frame) and is replaced by these.
- Also MEASURED, not this fault, not chased by the Builder's word: 9900 drawn after 9562 and 10437 against 9900 drawn after 7279, 9562, 7279: 844 px, 150 over 8, worst 45; 504 of them one crescent at x 435..462, y 427..478 on a curved grey piece beside the beam's bright core.
- Mends tried. V1 (a rest() on the arena called when it has no view): 7279 after 9562 still 28,071 px, that path is not reached there: dropped. V2 (the five lava values only): 7279 after 9562: 0 px; after 9900: 103,176 px: not enough.
- The mend committed (src/arena/roomlight.ts, src/arena/index.ts): `roomLightApply(posed = false)`. src/app.ts calls it before every film sample and after every film frame; unless the arena calls it while posed (its two calls pass true), it puts room.beam and room.glass to 1 and lavaUnder, lavaDull, lavaWall, lavaBounceK, lavaSoot.z to 0. A posed arena writes all of them again in the same sample, after this call. The live site never reaches the new lines: its only callers are the arena's two.
- MEASURED with the mend (scratch, before the commit): 7279 after 9562 and after 9900: 0 px against first; 7600 after 9900 and after 9900 then 9562: 0 px; 9562, 9900 and 10437 against the same frames without it: 0 px. Live check with it: "LIVE STILLS hd55 vs base8: 0 px differ in 8 pictures".
- Not reset by it and not measured as stale: lavaFill, lavaDay, lavaNear, the lava's shock, surge, beam and cut lines.
- Test changed, tests/c8s-roomlight.test.ts, "keeps no clock and no cue frames of its own, and reads no chance": the expected list of imports of src/arena/roomlight.ts has a fourth line, `import { lavaBounceK, lavaDull, lavaSoot, lavaUnder, lavaWall } from './lava/under'`. Its claim still holds: the new import brings five values only; src/arena/lava/under.ts imports nothing but three and holds no clock, no cue frame and no chance (read, and grep for Math.random, Date.now, performance.now, CUE, filmFrameNow, setFilmFrame: none).
- Rule until a join carries it (critic 9:46 and 9:59, Builder 10:00): every still of 7279 to 7644 is drawn first in a fresh session or in ascending order, and its sheet says which.
- Sheets: z26 (7279, four strips) and z27 (7600, four tiles) to the Builder and the critic; the critic took both as proof of the fault and of the mend. z28 (item 8, 7601 to 7700, a fresh draw from a clean copy of bf45e6b2, hd, draft, ascending) to the wiring helper 9:58 AM MT; the taken sheets t13 to t20 and t27 are gone from disk.
- The seven lines to the wiring helper (9:24 AM MT), who took each commit: 5eeecc4a Builder "it stands as a step", critic on t13; 054adaa6 pushed on the Builder's go, critic UNKNOWN; ecd93e86 the Builder's go to the boss helper, the critic's word STATED by the boss helper only; 8bd17295 critic on t20 (step at draft), Builder yes; d8eea1ac the Builder's ruling, critic on t20 (foot taken at draft); b8d8ccf8 Builder "taken at draft for this one change", critic UNKNOWN; bf45e6b2 Builder yes. 9d78fd1f is none of the seven and not an ancestor of bf45e6b2 (git merge-base --is-ancestor: exit 1).
- The smoke mend (arrow-smoke-day-colour.patch, sha256 045a76dd...) is taken by the Builder and laid by the wiring helper; not in this branch.
- Camera helper 9:50 AM MT: my two calls of its table (lensOf and the rim's way) hand it the whole frame's time while the shutter's steps stand at +0.125 and +0.375; on played 9634 the stroke and the ball at its foot stand 2 to 3 px apart between the two ways (16,650 px, 541 over 24), 0 px on 56 other frames it drew. The Builder: no mend before Thursday unless it shows on a sheet at 960. Not mended.

## The order fault on 7602 to 7643, found and tried in scratch; leg 0 counted (written 2026-12-02T17:26Z)

- Full suite on e480c44f (MEASURED, /tmp/sess/full-e480.log): "Test Files 2 failed | 327 passed | 9 skipped (338)", "Tests 27 failed | 3488 passed | 40 skipped (3555)", EXIT 1. The 27 are the standing ones: 26 in tests/config.test.ts, 1 in tests/b-video.test.ts.
- Fault of mine (STATED, then MEASURED): the far ground `beyond.object` hangs on the arena root's parent, and `pose` in src/arena/index.ts returns early when the view's time is under 0 without hiding it. So a frame of about 7602 to 7643 drawn after any frame from ARRIVAL on keeps the far ground of that later frame. On a clean copy of e480c44f, 7640 after 9900 against 7640 ascending: 13,072 px, 2,707 over 8, worst 229.
- Scratch fix, NOT committed (waits for the Builder's word): in that early return, `if (beyond) beyond.object.visible = false`. Patch kept at /home/user/workspace/order-7640-scratch.patch (566 bytes). MEASURED in one session, preview draft, order 7620 7640 7643 9900 7620 9900 7640 9900 7643 9562: 7620, 7640, 7643 after 9900 against their ascending draws: 0 px each; 7640 ascending, 9900 and 9562 against the stills of e480c44f: 0 px each. tsc EXIT 0. The live site never makes `beyond`.
- Leg 0 kept in the edge band, scratch only, for the Builder's ruling (the commit d624aa47 has all four legs out). MEASURED against the commit's stills at 960 draft: 9562: 4,142 px, 2,212 over 8, worst 140, x 310..387, y 84..298; 9563: 2,916 px, 1,317 over 8, worst 106; 9564: 5,547 px, 2,192 over 8, worst 64. My count in the machine's box (px over 8 against the edge light off that survive a 9 by 9 opening, in 100 of the box): 6.0, 5.5, 5.4 with leg 0 in; 5.1, 5.1, 5.0 with it out. The other three boxes do not change.
- Sheet z29 (/tmp/sess/z29-order7640-leg0.png): 7640 ascending, after 9900 before and after the fix; leg 0 out and in on 9562 and 9564.

## The far ground hidden before ARRIVAL, its own local commit (written 2026-12-02T17:35Z)

- The Builder about 10:33 AM MT: "The 7640 fix: yes. Commit it locally as its own commit on e480c44f (film path only, the one line in the arena's early return) ... No push." Leg 0: "OUT, as committed in d624aa47. One rule for four legs". The crescent on 9900: "left as it is".
- The commit: in src/arena/index.ts, `pose`, the early return when the view's time is under 0 now hides `beyond.object` first. Nothing else. The live site never makes that object.
- Test added, tests/c8s-sky.test.ts: "is hidden by the ground on every frame the arena has not yet come, so a frame before ARRIVAL drawn after a later one keeps none of it" (reads the source line). None changed, none removed.
- Before the commit: tsc EXIT 0; the two test files "Tests 49 passed (49)" EXIT 0.
- Owed after it by the Builder's point 4: one fresh session in ascending order of 7602, 7603, 7620, 7640, 7643, 7644 on this head as one sheet to the critic; until the critic rules it, what was ruled of the cap's colour on 7603 to 7644 and of the swap at 7602 counts as not proven.

## After the commit 0cf91e3c (written 2026-12-02T17:55Z)

- Checks on 0cf91e3c (MEASURED): tsc EXIT 0; the two test files "Tests 49 passed (49)" EXIT 0; live check "LIVE STILLS hd55 vs base8: 0 px differ in 8 pictures" EXIT 0; full suite "Test Files 2 failed | 327 passed | 9 skipped (338)", "Tests 27 failed | 3489 passed | 40 skipped (3556)", EXIT 1: the standing 27 (26 in tests/config.test.ts, 1 in tests/b-video.test.ts).
- Clean copy of 0cf91e3c, 960 draft, one session 7620 7640 9900 7620 9900 7640 9562: 7620 and 7640 after 9900 against ascending: 0 px each; 9900 and 9562 against e480c44f: 0 px each.
- The scratch patch named in the section above (/home/user/workspace/order-7640-scratch.patch) is deleted; the commit's patch is /home/user/workspace/far-ground-hide-0cf91e3c.patch (sha256 208dbcec..., 1507 bytes), sent to the wiring helper.
- Item 8 redrawn by the Builder's point 4: sheet z30 (/tmp/sess/z30-item8-fresh-0cf9.png), clean copy of 0cf91e3c, hd, draft, one fresh session ascending 7602, 7603, 7620, 7640, 7643, 7644. The critic 10:44 AM MT: "THE CAP'S COLOUR ON 7603 TO 7644: PROVEN on a fresh ascending draw, TAKEN."; "THE SWAP AT 7602: TAKEN at the tiles' size"; asked the cap alone at 1:1 on 7601, 7602, 7603.
- Sheet z31 (/tmp/sess/z31-cap-swap.png), same copy, a second fresh session ascending 7601, 7602, 7603. MEASURED, my count (orange: red over 150 and red less blue over 90 in hd x 744..1176, y 898..1018; word: px with all three over 200 inside the orange, 20 px in from its ends and 8 from top and bottom): orange 17,492 / 17,500 / 17,494 px, mean (193.6, 77.9, 26.8) on all three; word 719 / 718 / 721 white px, 87 px wide, 21 high on all three. Cap box (x 780..1140, y 880..1040) frame against frame: 0 px over 8, worst 6.
- Leg 0 stays out (Builder, about 10:33). The crescent on 9900 is left as it is.

## dispose tested by a frame; the camera finding left (written 2026-12-02T18:20Z)

- The Builder 11:05 AM MT: "The camera helper's 9634 finding: if nothing but time held it back, mend it in scratch now ... If a ruling of mine put it after Thursday, tell me in one line which, and leave it." "dispose: test it by a frame." Answer to the first: his 9:48 point 3 ("no mend before Thursday unless it shows on a sheet at 960"); left.
- How dispose is reached (MEASURED with scratch counters in makeBeyond and dispose, restored): the far ground is made on the first boss frame of a session and disposed when the film goes to a frame of another page (Decision 10437, or 7200 before the boss); a later boss frame makes it again. One session 7200 9562 10437 9562 10437 9562 9900 7200: made/disposed 1/0, 1/1, 2/1, 2/2, 3/2, 3/2, 3/3. No page error.
- My dispose (MEASURED by listeners on every geometry and material under my object): 17 geometries, 21 materials; 36 disposed. Kept: the splash's plane geometry (FAULT of mine: not in the list) and the sill's material, which is the shared ceramic of materials() and not mine to dispose. The renderer's own count across my dispose: geometries 550 to 541, textures 66 to 61.
- Scratch mend, NOT committed (waits for the Builder's word): `splash.geometry` into dispose's list. With it 37 of 38 disposed, kept only the shared ceramic; 9562 first and remade equal to the draws without it (0 px).
- Pictures: 10437 second against first: 0 px. 7200 after 9900 and three disposes against fresh: 0 px. 9562 made again after Decision against its first draw: 49,626 px, 15,476 over 8, worst 79, darker on 15,388 of them, all on the machine. NOT mine: src/boss/look1/dread.ts line 206 takes the base colour, metalness and env of the boss's metals from the kit at make time, and lookKit() (kit.ts line 325) hands every make the same kit, left dimmed by the last pose. Scratch trace in that file (base kept from the first make; restored): 9562: 17,395 px, 2,387 over 8, worst 67, on two small parts of the machine (another kept value, not traced); 9900 after the remake against the head's 9900: 90 px, none over 1 level (was 844 px, 150 over 8, worst 45: so this is the owner of the crescent on 9900).
- Also found, owner UNKNOWN, not traced: the renderer's geometries grow by 357 to 365 for each round of boss frame then Decision (650, 1015, 1372 at 9562; 478, 835 at 10437), textures by 3 to 7.
- Sheet z32 (/tmp/sess/z32-dispose.png).

## The splash's plane given back at dispose, its own local commit (written 2026-12-02T18:29Z)

- The Builder after 11:26 AM MT: "YES: commit the splash.geometry line locally as its own commit on 0cf91e3c with the one test line; tsc 0 and the 0 px frames as you measured; not pushed." Also: the boss's kept kit goes to the boss helper with his order to mend it; the geometries that grow by about 360 a round are "not yours to trace now".
- The commit: `splash.geometry` into the list of geometries in dispose, src/arena/beyond.ts. Nothing else in src.
- Test changed, tests/c8s-sky.test.ts, "carries the page's own ground on past its lower edge in that row only, lapped over the edge and held still against the ground's knocks": one line added beside its line on the shared ceramic, reading that dispose's list names the splash's geometry. Its claims hold as before; none removed.
- Before the commit: tsc EXIT 0; the two test files "Tests 49 passed (49)" EXIT 0. MEASURED in scratch before: 37 of the 38 geometries and materials under the far ground disposed, kept only the shared ceramic.
- The critic 11:29 AM MT on z32: "TAKEN AS PROOF: the far ground is made and disposed once a round; 10437 second against first 0 px; the 844 px on 9900 have their owner: the boss look's kept kit."
