# Round 27, unit `site`: a polish round past the round limit, on the trial version after change notes 002 to 004

Written 2026-11-29T18:13Z. Judged: the trial version at 9ce53f67 (`agent/trial-p17`), engine hash a2043cdc856285a0, the build published on the trial link at 8:18 AM MT on 11-29. The round's line under "Rounds" in `kit/PROGRESS.md` was written at 15:46Z and pushed before any pack was built and before any critic was asked. It is the first round since change notes 002 to 004 rebuilt the site; round 26 was stopped by note 002 on 11-27.

## Scores

| Critic | What it saw | Model family | Score | Severe | Major | Minor |
|---|---|---|---|---|---|---|
| R2 | the jury: 30 jurors, five to each of the six judged pictures of the pages at rest | Kimi 8, GPT 8, Claude 7, GLM 7 | passes by the rule's arithmetic only (see below) | | | |
| R4-1 | motion, set A (10 sheets): the arrow walked across a page, one page turn on three sheets, the page seating on four sheets at every sixtieth of a second, a bolt hitting the arrow, the machine page playing its scene as a film on one sheet | GPT | 7 | 1 | 2 | 0 |
| R4-2 | motion, set B (9 sheets): a key pressed and let go on two sheets, the page takes the arrow on three, gives it back on four | Kimi | 8 | 0 | 1 | 1 |
| R5-1 | story and look (9 sheets): the six pages at rest, the application with its controls, the touch page, one visit in order on six sheets (step 3 with nine frames of the pinball film) | Kimi | 9 | 0 | 0 | 1 |
| R8-1 | the site as a web page (9 sheets): the six pages at rest one by one, the application with its controls, the touch page, the controls at their real size | GPT | 7 | 1 | 4 | 0 |

Together: 2 severe, 7 major, 2 minor. All scores are STATED by the critics.

Not passed. The pass is the machine checks green including G15 to G18, the measures green, R4, R5 and R8 each at least 9 with no severe or major issue open, and R2 by its rule. The lowest score is 7 (R4-1 and R8-1); two severe and seven major issues are open. The motion critic R4-2 marks its own card as passed at 8 with a major issue open; by the kit's rule that is not a pass.

## The jury (R2)

30 of 30 in by 15:59Z, none replaced: every answer (d), a picture from a web demo or an app (confidence 35 to 99); 0 of 30 against 0 of 50 on the ten controls of a like kind, whose votes are carried (all 19 control pictures byte equal to round 26's by sha256), a pass by the rule's arithmetic only; held against all 19 approved keys (36 of 95) it would not pass. The controls are the approved pictures at the config's paths, which are older than change notes 002 to 004: the careers page's new approved picture is not among them, and the paths are Brandon's

## Machine checks and measures

Not run as parts of this round, so both parts stay unticked in the round's line. G15 (memory), the look under load, the shadow looks, the dark look and the measures were not run on 9ce53f67. What is MEASURED nearest to it: the trial version's whole chain on the later build d67ff77a (17:21:44Z to 17:50:17Z): `npx tsc --noEmit` exit 0; the tests exit 1 with one file red, `tests/config.test.ts`, 26 tests, the known red length checks carried by change note 003, update 5; 236 files and 2843 tests green; the build exit 0. G15 alone is run before round 28.

## The packs

built by the Builder's chain in `wja-merge` on 9ce53f67 (engine hash a2043cdc856285a0, the same as the published build): the jury pack (exit 0, 15:48:23Z, 25 pictures in three sets), the web page pack (exit 0, 15:49:54Z, 9 pictures, long edge 1400 px, looked at by the Builder as one sheet: nothing broken); the story pack ended with exit 0 at 16:02:20Z with a held picture of the ball port in tiles 3 to 11 of its step 3 sheet, where the published site plays the pinball video (a fault of the pack tool, whose replay steps the page's clock; the story critic was not asked on it), and was made again with the mended pack tool, exit 0 at 16:21:53Z, nine different frames of the film in those tiles (looked at by the Builder at 16:22Z); the motion pack stopped with exit 1 at 16:02:21Z on the word `draft` in a sheet's heading (the pack's own rule on neutral names); made again since 16:22:12Z it stopped at the tool's own check of the close sheets' second visit (exit 1 at 16:30:17Z and again at 16:31:40Z; a third run printed the cause and ended with exit 1 at 16:33:39Z: at 2 device pixels to a pixel the page got half of a wheel's travel, scroll 14.5 against 28.9, MEASURED); the tool was mended (not committed yet) and the fifth run ended with exit 0 at 16:53:55Z: 19 pictures in two sets (A 10, B 9), with no sheet under the headings flippers and flip because the machine page plays its scene as a film; its scene sheet looked at by the Builder at 17:04Z: nine different pictures, eight of the film and the page again

## Who was asked, and when the answers came

R8-1 GPT (`r27_critic_r8_1`, gpt_6_2_sol) 15:50Z with the 9 pictures of the web page pack and the card's text alone (the sent text checked against `brief-A.txt` after the ask: the same, word for word; ask in `../wja-scratch/r27/ask-r8.json`); the 30 jurors of R2 (`r27_juror_01` to `_30`, five a judged picture, Kimi 8, GPT 8, Claude 7, GLM 7) asked 15:57Z, each with one picture and the jury's text alone; R5-1 Kimi (`r27_critic_r5_1`, kimi_k3) 16:26Z with the 9 pictures of the story pack as made again and the card's text alone (the text sent is `brief-A.txt` as read from the file; ask in `../wja-scratch/r27/ask-r5.json`); R4-1 GPT (`r27_critic_r4_1`, gpt_6_2_sol) with the 10 pictures of set A and R4-2 Kimi (`r27_critic_r4_2`, kimi_k3) with the 9 pictures of set B, both 17:05Z, each with its set's brief word for word and nothing else (ask in `../wja-scratch/r27/ask-r4.json`)

## Every issue, in the critic's words, and what the Builder does with it

### R8-1 (GPT), score 7

- **severe**, Step 3 at rest, between the instructions on the left and the pipe at the far right: There is no visible starting control or instruction that connects the assessment to the pipe. The pipe looks physically attached, but the page reads as if its main interactive panel never loaded.
  - The Builder: Order PV7 (`pv_assembler`): step 3 gets a starting button with the draft words "Begin assessment". The words are a draft and are with Partner since 10:13 AM MT. Not built into the trial version when this summary was written.
- **major**, Bottom-left sound and film controls over the landing-page ticker: The utility pill covers the ticker text, so it is neither out of the way nor clearly separated from the page content.
  - The Builder: Order G8 (`b_shell_builder`): the control row is docked clear of the quotes strip. Merged into the trial version on the Builder's machine (aab29878), not pushed and not published, because the same branch darkens the capsule on the careers page and moves the sound bar's words, which nobody ordered. Order G9 puts each of the two looks behind one named setting and fits the row into windows 360 to 414 wide.
- **major**, Contact number field and Continue button, compared with set-A-02.png and set-A-05.png: The form jumps to a centered column while the heading stays left-aligned. Continue drops to the bottom-right with a large blank gap, then Submit moves to the center on the next form. The user has to find the primary action again on each step.
  - The Builder: Order F1, point 1 (`b_camera_builder`). On `agent/b-step2-grid` at 0261bddd steps 1 and 2 stand on one grid (fields x 128 to 1792) with one action row, Continue at one place (MEASURED by the helper; the sheet was looked at by the Builder at 18:07Z). The Builder's ruling of 18:11Z: the row is shared at step 2's place, the tests follow it in a strict form, the rule the helper added above the row comes out because the approved picture has none. Submit on step 4 is left in the middle of its page: it is the button the boss rises out of, and the fight is built round that place. That is the Builder's choice and not a decision of Brandon's; if round 28's critic holds the point, it goes to Partner. Not merged yet.
- **major**, Empty Contact number field beneath the label: The blank field looks like a dropdown, not a phone input, and gives no cue about what opening it will do. Even if the unexpected picker is the joke, the first interaction should be legible.
  - The Builder: Order F1, point 2. On `agent/b-step2-grid` at 881b5ab2 the field holds the grey draft placeholder "(000) 000-0000" for the moment before it turns on the visitor. The chevron stays, because the approved picture `references/approved/step2-rest.png` shows it. The placeholder is a new on-screen word, a draft, and goes to Partner.
- **major**, Application utility row and centered Play button on the film still: 'Skip step (Accept Defeat)' borrows the joke's voice, so it is hard to tell whether it is a real escape hatch. In the film state the live-looking orange application button also competes with the Play control.
  - The Builder: Order G8: the skip control is drawn as a button, and a veil lies over the film's still so that the orange button no longer competes with Play. The words "Accept Defeat" are kept by Brandon's decision (change note 004, item 12). Merged locally with Order G8, not published yet.

### R4-1 (GPT), score 7

- **severe**, outgoing page, 0:10.07–0:10.17, the four benefit cards along the lower edge (starts in set-A-02.png): The four cards visibly hang below the rotating page silhouette like loose tabs. The turn is legible, but the old page does not read as one rigid slab.
  - The Builder: Order T1, point 1 (`b_boss_builder`). Mended on `agent/b-turn-face` at dc82aa72: a turning page is one slab and nothing is drawn outside its outline. MEASURED by the helper: bright pixels outside the outline on the judged frames from 1,941 up to 162,268 before to 0 after. The helper's sheet was looked at by the Builder at 18:09Z: the four cards end at the page's edge on all four frames. Not merged into the trial version when this summary was written.
- **major**, slab landing, 0:10.48–0:10.70 across set-A-06.png to set-A-08.png, especially the right edge and step rail: The slab reaches the seat, then its edge pulls back into view and expands again through successive beats. The whole page looks spring-mounted rather than stopping with mass; the seat does not give a distinct counter-response.
  - The Builder: Order T1, point 2. Mended on `agent/b-turn-face` at 0a323f65: from the contact on the arriving page lies flat. MEASURED by the helper on the stepped live site at 1920x1080: the gap at the top and right edge is 0 on every frame from the contact. The view's jolt and the caps' hop of 9 to 12 px over five frames were there before and stay. Looked at by the Builder at 18:09Z. Not merged yet.
- **major**, machine event montage, particularly the flipper-save and final return to the page: The stills show roughly what happens, but not whether the ball snaps off the flipper or how the visitor loses and regains control. The frames are seconds apart, so ball speed, impact timing, camera ease and stability cannot be judged from this sheet.
  - The Builder: A fault of the pack, not of the site: on the live site the machine page plays the pinball video, and the motion pack showed it as nine moments seconds apart. Before round 28 the motion pack gets sheets of step 3 with frames in a row (the vacuum, the join into the video, hits inside it, the join out).

### R4-2 (Kimi), score 8

- **major**, the shredded letter-bits under the shredder roller, upper left of the window (run set-B-06 to set-B-09, frames 0:42.33 to 0:42.55): the bits fall plausibly like light confetti until 0:42.33, then the remaining clump hangs motionless under the roller and dissolves in place instead of falling, landing or leaving view - the debris evaporates rather than obeying gravity, which reads weightless once you watch the slot for the second the arrow is being handed back
  - The Builder: Holds. The Builder looked at set-B-07: the bits stand at one height from 0:42.37 to 0:42.55 and are gone by fading at 0:42.50 and after. Order M1 (`b_resume_builder`, branch `agent/b-shred-fall`): the bits keep falling and never fade as a still clump, on the live site and in the film, with no change of length. Not answered when this summary was written.
- **minor**, the take, frames 0:30.02 to 0:30.05 (run set-B-03 to set-B-05): the wind-up for the big action is a single frame of white wisp at the arrow tip (0:30.03), then both arms are at full extension two frames later; at normal speed the seizure reads as arms appearing rather than shooting out, and this is the story's biggest beat
  - The Builder: Holds in part. The Builder looked at set-B-03: one frame of wisp at 0:30.03, then the arms reach the paper over five frames, 0:30.05 to 0:30.12, not two. Order M1 asks for a cue of 4 to 6 frames before the arms, the reach unchanged.

### R5-1 (Kimi), score 9

- **minor**, page 1 of 6 vs pages 2-6: the landing page is flat, near-white, modern CSS (flat solid-orange pill button, flat nav) while pages 2-6 are soft-3D apparatus on a warm gray texture with chamfered metal-and-orange controls; the palette, type and voice carry across, but the material language changes the moment you cross from page 1 to page 2
  - The Builder: Not changed, by Brandon's decision: the careers page is PAGE B as drawn, "the flat white website included" (change note 003, section A, item 1), an ordinary company website that the application then betrays (change note 002, section E).

## Known before the critics answered, and told to none of them

Known and open on this build, named here before the critics answer and told to none of them: the pinball video is a silent stand-in at the draft setting, with a step at the first pictures of its draft pieces; the arrow covers part of the caption "They turn back." on 13 film frames (a mend is chosen, the low caption place, not in this build); Firefox and WebKit are untried; what the cut-out in the caption panel costs on a graphics card is UNKNOWN; the video's ground is speckled in a window 390 wide (Order PV4 measures it); the pack tools were written for the site as it was before the change notes and are tried here for the first time on the rebuilt pages, so a pack may fail and be mended before its critic is asked.

## Keys released

With this summary the keys of the four packs are copied into this folder (`KEY-R2.json`, `KEY-R4.json`, `KEY-R5.json`, `KEY-R8.json`, from `out/work/keys/round-027-*.json` of the trial tree) together with each pack's list (`PACK-R2.json`, `PACK-R4.json`, `PACK-R5.json`, `PACK-R8.json`). No critic saw a key. The raw answers stay in `../wja-scratch/r27/raw/` on the Builder's machine.

## What follows

Orders T1, F1, G9, M1 and PV7 are merged into the trial version one by one as each is accepted, the whole chain is run, the trial link is published again and opened in a fresh browser. The motion pack gets frame-row sheets of step 3. G15 is run alone. Round 28 then judges the mended version with other model families on each seat where the rule allows. The round is below the bar; by note 3 of "Notes from Brandon", point 4, the work goes on.
