# The fight: building brief 1 (who owns which file, and the first pass)

From the FIGHT DIRECTOR (/root/fight_plan_judge) by the lead's order 678, Friday Dec 4, Mountain Time. It goes with three attachments: the choreography (shot by shot, one page per sequence), the map of the track's cut, and the cue sheet in bars and beats. Labels: MEASURED, STATED (by whom), UNKNOWN.

## 1. What is built

The final fight of "The Worst Job Application Ever", planned anew on Brandon's track. Brandon rated the old fight 3 of 10; the floor is 7 and the aim is 9. His words: "think of like a Dragon Ball Z fight", "a pretty even fight a lot of back-and-forth both getting good hits in", "every single scene has to really earn its place", "like it's one cohesive product and not just music behind a fight". The old scene is history: nothing of it is kept for its own sake; a piece of it is used only where a shot names it.

## 2. Rules for every builder

1. The fight speaks in running bars and beats of the cut track. Nobody types a played frame; frames come from the clock folder (STATED by wiring).
2. Every layer file is a plain function of the scene's frame and keeps no memory from frame to frame (wiring's rule 1; it is also what keeps a picture at 1.65 s instead of 12.4 s, MEASURED by wiring).
3. You edit only the files named as yours below. No old file is edited by a scene builder; an old body is called, not changed. If you need a change in another owner's file, ask that owner by mail and tell me in one line.
4. A sequence starts and ends exactly on the border state in the choreography. If your layer cannot meet a border, tell me before you build round it.
5. Base branch: laid-940b6514. Your branch: wip/<your agent name>, plain push, never main, no force. Author "Brandon Church <200545962+BrandonChurch93@users.noreply.github.com>"; the trailer "Co-authored-by: Perplexity <noreply@perplexity.ai>" once per commit. No tag, no pull request, no deploy, no final render, nothing published.
6. No paid call of any kind, tests included. No new voice for the arrow: no word, grunt or cry beyond the approved texts; the approved lines ride as words on screen and their room is kept. No new word, sign or display on screen: the fight has none; if you think you need one, ask me first.
7. Fixed, not to be touched by one pixel: the form page before the page breaks; the landing, the walk to the Submit button and the press after the fight; the approved looks of the arrow, the machine and the worlds; the approved voiceover texts. The page is not dimmed.
8. Standing bans on him (STATED by the acting helper from the lead's and the picture critic's rulings; they are not Brandon's own words and hold ONLY UNTIL the lead's order 679 arrives, which rules on them): no ghosts or afterimages, no streak behind him outside the two named leaps, no glow or second outline round him, no brighter face, no soot on his white, no change to the power-up's flame, his size never changes. Speed reads from the path, the lens, dust, debris and the machine's reaction.
9. Six rules of the choreography: in the half-time bars a blow lands on beat 1 and the answer on beat 3; in the loud bars a blow on every beat, one idea a bar, cuts on bar lines only; nothing lands between hits of the track; he is on the left and the machine on the right; the machine never leaves the ground, he flies; no health bar.
10. Pictures, long logs and diffs go to the picture critic /root/sheet_critic and to my viewer critics, not to me. To me: verdicts of five lines, each fact labelled. Mountain Time. Plain words, "pixels" not "px".

## 3. Who owns which file

The layout is wiring's: src/scenes/fight/, one folder per sequence, one file per layer, one owner per file.

| Sequence folder | Running bars | hero | machine | beams | wreck | room | sky | lens | words | cues (sound) |
|---|---|---|---|---|---|---|---|---|---|---|
| s1 ENTRANCE | 5 to 8 | acting | boss-look | none | wreck | arena | sky | camera | sky | sound |
| s2 ROUND ONE | 9 to 16 | acting | boss | none | wreck | arena | sky | camera | sky | sound |
| s3 WALK UP AND WAKING | 17 to 24 | fight | boss | finish | wreck | arena | sky | camera | sky | sound |
| s4 ROUND TWO | 25 to 32 | fight | boss | none | wreck | arena | sky | camera | sky | sound |
| s5 FALSE WIN | 33 to 34 | fight | boss-look | none | wreck | arena | sky | camera | sky | sound |
| s6 FRENZY | 35 to 41 | fight | boss | none | wreck | arena | sky | camera | sky | sound |
| s7 HUSH | 42 to 45 | acting | boss | finish | wreck | arena | sky | camera | sky | sound |
| s8 FINISH | 46 to 55 | acting | boss | finish | wreck | arena | sky | camera | sky | sound |

- acting = /root/b_resume_builder; fight = /root/b_fight_builder; boss = /root/b_boss_builder; boss-look = /root/b_bosslook_builder; finish = /root/b_finish_builder; wreck = /root/b_wreck_builder; arena = /root/b_arena_builder; sky = /root/b_shell_builder; camera = /root/b_camera_builder; sound = /root/b_sound_builder; wiring = /root/b_wire_builder.
- In a sequence the machine's own fire (guns, rockets, the swept beam, bolts, the three beams before the finish) is written in machine by the machine's owner there, and his hand blasts in hero by his owner there: a blow and its light are one thought. The layer beams exists only where travelling light is a job of its own: the gold fire of the waking, the two lights of the hush, and beam against beam in the finish.
- Shared pieces, one owner each: clock (map, cue sheet, the generated table of frames, and the borders typed from the BORDER IN block of each sequence page): fight, as keeper of the sheet. kit for his body (the click, the fly pose behind two hands, the low spent pose of the first fixed frame, the fist's window): acting. kit for the machine's states (the glass over the button, the lamp groups, the burst of the second form, the white core): boss-look. kit for the machine's strikes and reactions: boss. The contract, the order of sequences, the switch and the hook into the film: wiring.
- The wreck's LEDGER: wreck, with arena. The walk and the press after the fight are fixed and are drawn from the OLD fight's wreck (STATED by wiring, MEASURED there by reading), so the new fight must end on it. The ledger is one table: every large thing the old wreck holds (eight pillars, two panes, four corner guns, the crater of his power-up on the left slab at about page 275,517 (it is made by the power-up of bars 23 to 24, there and nowhere else), the two holes and ring cracks of the slam, the swept beam's channel, the furrow of the last beam, the tilted slabs), the hit of the new fight on which it is seen to break (the choreography names most; the wreck helper proposes the rest to me), and whether the fixed frames show it. Small wounds (craters, pit rows, cracks) that no shot shows being made may change over to the old list under the white of 51.3.
- The last frame of the fight must LOOK like the first fixed frame (wiring's sheet fixed-part-sheet-fight.png goes with this brief): dark, straight down, the eye over page (924,591) at a height of about 1510, field 20 degrees; the Submit button glowing in the furrow; he low and spent at his spot at the lower left. Wiring proves the fixed frames themselves by sha256; the last sequence's owners prove the border by putting the two frames side by side for the picture critic.
- Bars 1 to 4 (the omen) have no picture file: the form page stays as it is; only the track is laid there (sound), and only if Brandon says yes.

## 4. The first pass: blocking, not polish

The first pass is a BLOCKING of the whole fight against the track. For every shot of the choreography: both fighters in the right place and pose on the beats named in the cue sheet, the lens of the shot, the hit visible on its beat, and the track under it. No fine light, no fine debris, no new effect that takes more than a few minutes: where a thing is NEW (listed in the choreography), put the nearest thing that exists in its place and say so.

Order of work for each of you:
1. Read your cells in the choreography. Mail me within 15 minutes, five lines: what you can block at once, what needs another owner first, what you would cut.
2. Move your working copy to wiring's scene base (cut from laid-940b6514; wiring mails the branch and the commands when the empty scene draws its first frame). The scene is a page of its own: the old page and the old files are not edited; the old bodies (his, the machine's, the room's) are called through their makers. If your body can only be driven by the old film's frame or the old cue table today, the first thing you build is a way to drive it from a state your layer file gives: tell me in your five lines whether that is so.
3. Block your cells in the order of the film. Push to your branch; mail wiring "ready" with the head. Wiring joins.
4. Draw nothing for me. When the join plays, the rough pass is laid at every sixth frame, 960x540, with his track, and goes to the lead and to the critics.

After the rough pass: polish, the worst moment first, by the critics' ratings from 1 to 10 and their three worst moments.

## 5. What you send me

- Now: the five lines of point 4.1.
- A blocker you cannot lift in 20 minutes: at once, HIGH.
- Otherwise only "ready" to wiring, and one line to me when a sequence of yours is blocked.

## 5a. Rulings of 1:34 AM on the builders' five lines (they change this brief where they differ)

- s6 FRENZY's machine file is the boss helper's (every strike of 35.2 to 41.4 lives in its files); boss-look keeps s1 and s5 and gives the kit of states that boss calls: the glass over the button, the lamps and the eye, the burst of 35.1, the three bores lighting, the white core.
- ONE exception to "no old file is edited": the acting helper, owner of his body, adds optional fields to the body's own files (the fist, the warm edge light) so that both hero owners drive him from a state; left out, the old film draws as before, proved by sha256 on old frames, and wiring gates it on the fixed frames before it is joined. Nobody else edits an old file.
- The crater of his power-up is drawn by the hero's kit (its maker lies in the hero's file): acting gives it as one call, and each hero owner calls it from 23.3+ to the last frame.
- Room and wreck: the room (arena) draws floor, slabs, seams, lava, dust, smoke, floor light, and every pillar, pane and corner gun while it stands, and the gun's dead body; it fades pillars and panes before the lens from a list camera gives per shot. The wreck layer draws every break of the ledger from its beat on. A slab under a fighter's feet does not heave in the blocking; slabs heave away from the line between lens and fighters.
- The room may borrow the old film's frame only where no row of the ledger is in the picture, and in FI-09 and FI-10 so that the room's side of the last border is the fixed frame's own code, if wiring's contract allows it. Whoever sets the old film's frame sets it just before its own pose (boss's rule, taken).
- The clock: frames count from running 5.1 (bars 1 to 4 come out negative, for sound only); bar numbers never change. The one stop of the fight (four frames on 40.3) lives in the clock as an acted frame beside the scene frame.
- FI-10's lens returns wiring's own pose of the first fixed frame. HU-05 is the widest lens of the film.
- Out of the FIRST PASS, each with the nearest existing thing in its place and named: the hanging rocks, the pebbles, the stirring dust, grooves and prints, the dark from the edges inward, the braid, the lifted hull on 25.1, the drop on one knee on 29.3, the buck of 30.2+, the wing swat, the four ribs on four sixteenths, the burning foreleg, the step back on 23.3+. FIRST in the polish, because they are Brandon's own words: the rocks that lift and hang and the ground breaking at the power-up.
- Sound in the first pass: a kept sound only on rows whose "Heard" line names one and on 25.3, 38.3, 39.3, 40.4; nothing in bars 20, 33 and from 44.3 to 46.1.
- The wreck helper's ledger (ledger-wreck-v1.md, attached) is the ledger of record; its proposals are accepted: the black burnt bed round the button is scorched by the ball of light in bars 46 to 51 and by the furrow from 52.1; the near right heap of slabs rises with 52.1 and 52.4, the far right heap on 54.1; the three channels of bar 37 are narrow and gone under the white of 51.3. The furrow's line runs from page (680,702) through (960,647) to (1952,451) (MEASURED by the wreck helper): the finish's beam lies on it.

## 6. Notes to single owners

- fight (keeper of the sheet): the cue sheet's JSON is the one source; the table of frames is generated from it and from the map, never typed. The borders are typed from the BORDER IN blocks.
- wiring: running bars 1 to 4 (his track under the form page) and running bar 45 (the added bar of silence) are questions to Brandon. Both must drop from the map alone, without a builder touching a shot. The fixed part begins on bar line 56.
- finish: move to wiring's scene base before you write a line; your beam is a tube to a target today, so the ball between two beams, the second beam, the dome and the white are NEW: block them with the tube and a plain disc first.
- sky: the words on screen first (the approved lines in Thursday's spellings, at the places in the cue sheet's CAPTIONS, read from bars and beats), then the sky.
- acting and fight: the two pictures most likely to fail are 35.2 and 37.4. Have each drawn once as a single still for the picture critic before you build the bars round them.
- wreck: the ledger of rule 8 in the choreography is yours to keep; say within your five lines which of its rows you cannot do on its beat. The heaps of lifted slabs at the right and near right of the old wreck have no hit yet: propose one in the finish.
- sound: one hit sound per row marked "hit" at most, from the kept sounds or by code; rows 25.3, 38.3, 39.3 and 40.4 are yours as listed. No voice anywhere in the fight.
