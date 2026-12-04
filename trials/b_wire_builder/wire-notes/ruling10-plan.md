# Plan for ruling 10: the thirteen approved texts into content/narration.json (note 012 update 10, doubt 6)

Written by the wiring helper, 7:25 PM MT December 1, 2026 (02:25 UTC December 2). VERSION 2 of 7:46 PM MT (02:46 UTC), after the Builder's answers of 7:35 PM and 7:40 PM MT: line 2 stands at the Email field (section 1a), and no step depends on `audio.narratorVoice` (section 3a). Version 1 is kept beside this file as ruling10-plan-v1.md. A PLAN ONLY. No file is changed. Nothing changes until the Builder has said it in a status (row 22).

MEASURED by my run of 02:18 UTC: each "Text for the voice, exactly" of rows 97 to 109 of IN-FORCE.md is found letter for letter, once, in note-update-1.md (updates 3, 5 and 6). Row 98 (N1) and update 6 do not differ.

The tree this plan is written against: /tmp/wjae-open, on cb4be3a6. The `at` numbers of the Builder's branch agent/merge55 differ from cb4be3a6 in seven entries; this plan changes no `at` of an entry that stays.

## 1. content/narration.json, field by field

Each entry of `film` keeps `at` and `live` and gets two text fields kept apart:
- `say` (NEW field): the text for the voice, exactly as its row, with the tags in square brackets. Only the voice tools read it.
- `text` (the field that is there): the words on screen, by row 95: the same words without the brackets; line 2 and B1 end in a full stop; line 7 ends "STUDENT LOANS!" and the scream is not shown; the shout reads "I have ten years of experience".

| Row | Line | Key in `film` | What happens to the entry | `text`, the words on screen | Event that sets it off (src/audio/cues.ts) |
|---|---|---|---|---|---|
| 97 | Line 1 | `marketing.stroll.0` | there now; text replaced | Ahh. Here we have another job applicant, desperately hoping to pay their rent. Poor fool. They must have forgotten it is 2026. | null (sound allowed, page at its top) |
| 98 | Line N1 | `marketing.apply.0` | NEW entry | The position is only entry level, but requires at least five years of experience. | button-press on the careers page, kept over the turn (keeps: true). In the film the two drafts start it before the press, at "second" of src/film-order.json |
| 99 | Line 2 | `step1.email.0` | MOVES here from `step1.firstName.0`; text replaced | The application has sensed a candidate. ATS systems activate. | candidate-sensed (see 1a) |
| 100 | Line N3 | `step1.email.1` | NEW entry | Attention to detail was listed under required skills. | slab-drop |
| 101 | Line N4 | `step1.tug.0` | NEW entry | The applicant is fighting for a document that no human will ever read. | arms-out |
| 102 | Line 3 | `step1.shredded.0` | there now; text replaced | No need to worry about the shredded resume. It will need to be completely retyped anyway. | resume-received, as now |
| 103 | Line 5 | `pinball.seal.0` | there now; text replaced | The applicant must perform an assessment before continuing. | vacuum-on, as now |
| 104 | Line 6 | `boss.verify.0` | there now; text replaced | Still foggy from the assessment, the applicant carries on. They declare themselves human. Security flags this as unusual activity. | checkbox, as now |
| 105 | Line B (B1) | `boss.unfold.0` | NEW in this place; today line 7 part 1 sits here | Two-factor authentication engages. | unfold |
| 106 | Line 7 | `boss.unfold.1` | today three entries (boss.unfold.0, .1, .2); becomes ONE entry | The applicant has nothing left. They consider closing the Chrome tab. But then they remember their... STUDENT LOANS! | UNKNOWN: the event "after round one, the applicant beaten on the floor" is the fight helper's; power-up is the nearest I can see (src/pages/step4/index.ts line 661) |
| 107 | The shout | `boss.finish.0` | moves here from content/narration-drafts.json; words change from five years to ten years | I have ten years of experience | finish-arms, as now; loud: true, as now |
| 108 | Line 8 | `decision.letter.0` | there now; text replaced | After careful consideration, the company has decided to move forward with other candidates. | stamp, as now |
| 109 | Line 9 | `decision.reset.0` | there now; text replaced | On to the next application. | page-turn, as now |

`say` of each entry is the row's text letter for letter; it is not typed again here so that no letter can drift. It is copied by script from IN-FORCE.md and checked against the note file in the same run.

## 1a. Line 2 at the Email field: what that moves

Ruled by the Builder, 7:35 PM MT: the Name field is cut by note 012 item 7; line 2 is spoken as the turrets rise at the Email field (row 99).

MEASURED by reading this tree (join cb4be3a6): Step 1 still has both fields. config/showcase.json has the beats `step1.firstName` (2 to 10 s, event bolt-hit-cursor) and `step1.email` (10 to 17.9 s, event slab-drop). The page gives candidate-sensed in the Name beat (src/pages/step1/index.ts line 260). src/copy.ts lines 91 and 92 stop the site when the keys of `film` and the beats of the config are not the same set.

What moves, and whose it is:
- content/narration.json (this plan): line 2's entry moves from the key `step1.firstName` to `step1.email`, index 0; N3 follows it there as index 1. While the beat `step1.firstName` stands in the config, its key stays in the file with an empty list, or the site does not start.
- src/audio/cues.ts, `spoken` (the sound helper's, with my rows): `step1.firstName.0` leaves; `step1.email.0` is set off by candidate-sensed, `step1.email.1` by slab-drop.
- The page (the Step 1 helper's): candidate-sensed must be given when the turrets rise at the Email field. Until the one-field Step 1 is in a join, the event still fires in the Name beat, 8 s before the beat the line is filed under. So the move is right only together with the one-field Step 1. If ruling 10 is carried out before that, I enter line 2 under `step1.email` as ruled and say in the status that the film of that join speaks it at the Name field's turrets until the new Step 1 lands.
- config/showcase.json (kit numbers, the owner's, reported only): when the Name field goes, the beat `step1.firstName` and the seconds of the unit step1 change. Then the empty key leaves narration.json in the same commit.
- `at` of line 2 and of N3: set from the new Step 1's timing, not by me today. Until then line 2 keeps 0.1276 and N3 gets 0.
- cut/CUES.md and cut/CUTLIST.json are made again from the build (`npm run cut`), not edited.
- Tests that name `step1.firstName.0` or the old words of line 2: counted in section 3; none is loosened by me.

Stay as they are: `step2.crank.0` (line 4a) and `step2.crank.1` (line 4b), every field. `pauseMark` stays "/" because 4a and 4b carry it and the code reads it; no new text carries a mark (row 91). `liveOnly`: unchanged.

Leaves the file: `boss.unfold.2` ("They turn back. / One more round."), which is not among the thirteen.

`status`: one sentence added, saying that the thirteen texts of rows 97 to 109 were entered on the Builder's order by note 012 update 10 doubt 6, voice text in `say`, screen words in `text`, lines 4a and 4b unchanged.

`direction` and `rules`: NOT changed by this plan. They now disagree with the approved texts in three places and are the Builder's to rule: rule 1 ("The mark / is a pause"), rule 5 ("It never laughs and never raises its voice"; lines 1 and 9 have [chuckles], line 7 and the shout scream), `direction.notWanted` ("never excited"; row 110 wants "animated and fun").

`live` for the four new entries is a description in the file, not words on screen. Drafts, his to change: N1 "the visitor presses Apply for a Job"; N3 "the INVALID EMAIL slab lands"; N4 "the tug of war with the shredder begins"; B1 "the page breaks open, before the boss forms".

## 2. content/narration-drafts.json

- `film["boss.finish"]` leaves (the shout is approved and moves to narration.json). Its candidates A, B, C go with it; say if they are to be kept as a record somewhere.
- `status`: one sentence saying so.
- Until Brandon picks an opening, N1 for the two film drafts is read from the same narration.json entry; the drafts file gets no N1 row. (This replaces ruling 2's row in the drafts file, if ruling 10 is carried out first. If not, ruling 2 stands and N1 sits here as `marketing.ticker.0`, state "draft", read only when the opening is "hold" or "light".)

## 3. What must follow in code, or the site does not start (not content; each is another owner's file or mine as named)

- src/audio/cues.ts, `spoken`: new rows `marketing.apply.0`, `step1.email.0`, `step1.tug.0`; `boss.unfold.0` set off by `unfold` (today `boss-formed`); `boss.unfold.1` becomes line 7 whole; `boss.unfold.2` leaves; the mark `music-in` on line 7 is the sound helper's to rule with note 013 item 11.
- src/copy.ts: the type of a film line gets `say?: string`; the startup check stays.
- tools/sound.mjs and tools/lib/sound-batch.mjs (the sound helper's): send `say`, not `text`, and add no pause for a mark. Under the hold nothing is sent.
- Captions: a `text` without marks is one phrase, so a whole line shows at once until a take with word times exists (row 91: phrases come from the recording). Line 6 is 19 words in one caption. Say if a stand-in split at sentence ends is wanted until the takes exist.
- The kept takes: public/audio/index.json holds each take's words; a take whose words differ from `text` is not used (src/audio/standin.ts line 79; tools/mix.mjs line 415 stops the mix with "has changed since the take"). After the change ten old narrator takes and the old shout stop matching (the takes of 4a and 4b still match): the film runs on stand-in lengths (words at audio.narratorMaxWordsPerSecond, 3 a second) until the new takes exist. The sound helper's film mix laid from audio/kept is touched by this.

## 3a. The voice's name: nothing here depends on `audio.narratorVoice`

Ruled by the Builder, 7:40 PM MT (Partner's update 12): config/showcase.json stays as it is. The voice is called by the exact saved name of row 93, Worst Job - Narrator. If the voice list does not hold that exact name, nothing is generated.

- No step of this plan reads, writes or checks `audio.narratorVoice`. Sections 1 and 2 are text in two content files; section 3 is the reading of those texts by the site and the captions.
- MEASURED by reading: the one place that reads the value is tools/credits.mjs lines 178 to 182 (the sound helper's), which looks the voice up by it and stops with "no voice named" when it is absent. That tool is not run by this plan and is not changed by it. Under the hold nothing is sent.
- For the day the hold is lifted, the sound helper's to carry out, named here so it is not lost: the take is asked for under the name of row 93, letter for letter, and the tool stops before any spend when the list lacks it. That is a change in the sound helper's tool, not in the config and not in this plan.
- The `about` sentence of content/narration.json names the saved voice in words. It is not changed by this plan; say if it should read as row 93.

## 3b. Tests

- Tests that quote the old words: at least 7 files (b-shell-script, b-camera, b-voice, b-shell-caption-hole, b-shell-boss-low-caption, b-live-shout, b-finish-swell) by a search for the old lines; more may pin lengths. They would need the new words by your ruling; none is loosened by me.

## 4. Open, yours to rule before anything changes (point 3 is ruled; the voice name of version 1 is ruled and is section 3a)

1. The field name `say` for the voice text (the field `voice` is taken: it names who speaks).
2. Line 2 on screen: "ATS systems activate." as row 95 names it, though the voice text spells "A-T-S".
3. RULED 7:35 PM MT: line 2 at the Email field. Written into section 1a. Left open inside it: whether ruling 10 waits for the one-field Step 1, or is entered first with line 2 spoken at the Name field's turrets for the joins between.
4. Line 7's event and beat (the fight helper's cue table), and whether B1 is set off by `unfold`.
5. N1 on the live site: on the press, kept over the turn, as row 98 reads. The film's opening is governed by note 013.
6. Whether `direction` and `rules` are rewritten, and by whose words.
7. The order with the sound helper: the change drops every kept take from the film's timing at once.

Note on this file: the approved texts carry exclamation marks; they are quoted as approved.
