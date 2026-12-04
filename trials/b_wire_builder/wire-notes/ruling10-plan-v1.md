# Plan for ruling 10: the thirteen approved texts into content/narration.json (note 012 update 10, doubt 6)

Written by the wiring helper, 7:25 PM MT December 1, 2026 (02:25 UTC December 2). A PLAN ONLY. No file is changed. Nothing changes until the Builder has said it in a status (row 22).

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
| 99 | Line 2 | `step1.firstName.0` | there now; text replaced | The application has sensed a candidate. ATS systems activate. | candidate-sensed, as now |
| 100 | Line N3 | `step1.email.0` | NEW entry | Attention to detail was listed under required skills. | slab-drop |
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
- config/showcase.json (kit numbers, not mine to change; reported only): `audio.narratorVoice` reads "Worst-Job-Application-Ever"; row 93 names "Worst Job - Narrator".
- Tests that quote the old words: at least 7 files (b-shell-script, b-camera, b-voice, b-shell-caption-hole, b-shell-boss-low-caption, b-live-shout, b-finish-swell) by a search for the old lines; more may pin lengths. They would need the new words by your ruling; none is loosened by me.

## 4. Open, yours to rule before anything changes

1. The field name `say` for the voice text (the field `voice` is taken: it names who speaks).
2. Line 2 on screen: "ATS systems activate." as row 95 names it, though the voice text spells "A-T-S".
3. Line 2's place: row 99 says "the turrets rise at the Email field"; in this tree the event candidate-sensed is given at the Name field (beat step1.firstName). Does the key move to `step1.email`, with N3 after it there?
4. Line 7's event and beat (the fight helper's cue table), and whether B1 is set off by `unfold`.
5. N1 on the live site: on the press, kept over the turn, as row 98 reads. The film's opening is governed by note 013.
6. Whether `direction` and `rules` are rewritten, and by whose words.
7. The order with the sound helper: the change drops every kept take from the film's timing at once.

Note on this file: the approved texts carry exclamation marks; they are quoted as approved.
