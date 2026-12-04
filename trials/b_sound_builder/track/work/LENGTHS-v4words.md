# Expected lengths of the thirteen voice texts

Written by the sound helper, 2026-12-02T01:59:53Z. Every length here is an ESTIMATE; none is a take. Nothing was generated and nothing was spent.

IMPORTANT: the words below are those of script version 4 as pasted in note 012, with B1, because script version 20 (the approved texts with their tags) is not on my machine. Characters are counted as written here, spaces and punctuation in, no tags. When version 20 reaches me as a file I count again with the tags.

## What the estimates rest on (MEASURED)

- pipeline/change002/fast-takes.json at commit cb4be3a6 (written by f9a3d98a): the lengths of the twelve old lines without pauses. Line 1 there is the one real take made without pause marks (7.802 s for 126 characters, 16.1 characters a second, 2.82 words a second). The other eleven are the kept takes with the pauses cut and the slow setting undone (STATED there): 12.8 to 20.2 characters a second.
- All twelve together: 833 characters in 53.618 s = 15.5 characters a second, 2.72 words a second. The short lines run faster (20 characters a second for 5 words), the long ones with several sentences slower (13.4).
- The rule used: seconds = characters / 15.5, with a range from characters / 17.5 to characters / 13. A written (pause) adds its own time on top; I do not know whether version 20 holds any.
- The shout: the held draft shout line.boss.finish.0 (old words, five years) is 4.015 s; in the index its words start at 0.10, 0.66 and 1.30 s, its peak is at 1.85 s and its hold ends at 3.21 s.
- UNKNOWN and not in any figure: the pace of the new model (Eleven v4) and of the direction "unhurried, dry".

## The table

| Line | Words (version 4) | Characters | Words | Estimate s | Range s | Rests on |
|---|---|---|---|---|---|---|
| 1 | Ahh. Here we have another job applicant, desperately hoping to pay their rent. Poor fool. They must have forgotten it is 2026. | 126 | 22 | 7.8 | 7.2 to 9.0 | the one take made without pause marks, these very words in the old punctuation: 7.802 s, 16.1 characters a second |
| N1 | The position is only entry level, but requires at least five years of experience. | 81 | 14 | 5.2 | 4.6 to 6.2 | characters / 15.5 a second (range 13 to 17.5) |
| 2 | The application has sensed a candidate. ATS systems activate. | 61 | 9 | 3.9 | 3.5 to 4.7 | characters / 15.5 a second (range 13 to 17.5) |
| N3 | Attention to detail was listed under required skills. | 53 | 8 | 3.4 | 3.0 to 4.1 | characters / 15.5 a second (range 13 to 17.5) |
| N4 | The applicant is fighting for a document that no human will ever read. | 70 | 13 | 4.5 | 4.0 to 5.4 | characters / 15.5 a second (range 13 to 17.5) |
| 3 | No need to worry about the shredded resume. It will need to be completely retyped anyway. | 89 | 16 | 5.7 | 5.1 to 6.8 | characters / 15.5 a second (range 13 to 17.5) |
| 5 | The applicant must perform an assessment before continuing. | 59 | 8 | 3.8 | 3.4 to 4.5 | characters / 15.5 a second (range 13 to 17.5) |
| 6 | Still foggy from the assessment, the applicant carries on. They declare themselves human. Security flags this as unusual activity. | 130 | 19 | 8.4 | 7.4 to 10.0 | characters / 15.5 a second (range 13 to 17.5) |
| B1 | Two-factor authentication engages. | 34 | 3 | 2.2 | 1.9 to 2.6 | characters / 15.5 a second (range 13 to 17.5) |
| 7 | The applicant has nothing left. They consider closing the Chrome tab. But then they remember their student loans. | 113 | 18 | 7.3 | 6.5 to 8.7 | characters / 15.5 a second (range 13 to 17.5) |
| Shout | I have ten years of experience | 30 | 6 | 4.0 | 3.5 to 4.5 | the held draft shout "I have five years of experience": 4.015 s (same count of syllables), its hold ends at 3.21 s |
| 8 | After careful consideration, the company has decided to move forward with other candidates. | 91 | 13 | 5.9 | 5.2 to 7.0 | characters / 15.5 a second (range 13 to 17.5) |
| 9 | On to the next application. | 27 | 5 | 1.7 | 1.5 to 2.1 | characters / 15.5 a second (range 13 to 17.5) |

Sum: 964 characters; 63.9 s (range 56.9 to 75.7 s).

## The scream of line 7

No text of it is on my machine, and no take. If version 20 writes it as a tag inside line 7, line 7 grows by it. ESTIMATE with nothing measured under it: 2 to 4 s; my drafts hold 3.0 s as the stand-in. The power up reads its length from the take's marks, so the number moves by itself.

## What this changes

- My sheet MAP.md said 12 to 15 s for line 7. That figure rested on the slow kept takes with a pause at every mark (1.25 to 1.6 words a second). It is wrong for takes without pause marks. Line 7 as plain sentences: 7.3 s (range 6.5 to 8.7 s), the scream not counted.
- The Breath then is 0.3 s + the take + 0.6 s, rounded up to whole beats: about 18 beats = 8.57 s, not the 30 s of my first draft (which carries the long held takes, 29.15 s, for timing only).
- B1: 2.2 s (range 1.9 to 2.6 s). It fits bars 40 to 41 (3.81 s) with room.
- The shout at 4.0 s is 9 beats rounded up, so 8 beats (3.81 s) of silence are added at 81.3, as in the drafts.

## Item 10

Both lengths are read, not typed: power up = scream end mark minus scream start mark, from 72.1; finish = shout end mark minus shout start mark, ending on 82.1. In work/draft.py they are the two figures screamStandInS and shoutStandInS; when a take comes its marks replace them and every later mark moves with them.
