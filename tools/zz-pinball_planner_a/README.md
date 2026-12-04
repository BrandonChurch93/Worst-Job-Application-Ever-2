# Planner A's measuring tools (scratch, unread)

Pushed on the lead's order 715, December 4, 2026. These are the pinball planner A's own probes, copied byte for byte from his machine. They are NOT film source: nothing in src/, kit/, tools/ or tests/ imports them, they have no switch because no draw can reach them, and nobody has read them. Pushed is not joined.

They need Python 3 with numpy, Pillow and (the shift tools) opencv, and ffmpeg on the path. They read films, pictures and sound that are NOT in git.

| file | where it lay on his machine | what it does |
| --- | --- | --- |
| pass.py | in/pass.py | The raters' measure of a pass film. `python3 pass.py <dir> <film>` writes every frame to `<dir>/f/%04d.jpg` and the whole change between neighbouring frames (mean absolute difference of grey pictures shrunk to 480 by 270) to `<dir>/d.npy`; prints near-still runs, cut-like steps and dark frames. Sent unchanged to pin_s03 for the firehouse proof (order 704). |
| meas.py | meas.py | First measure, on Preview 55 only: motion and sound level by half second, 50 to 108 s. |
| shift3.py | in/shift3.py | Lens shift between neighbouring frames of a strip of pngs (the MENDED tool; the only one whose numbers were reported). |
| shift2.py | in/shift2.py | An earlier lens-shift trial with a mask and phase correlation. |
| shift.py | in/shift.py | FAULTY first lens-shift tool. Kept only for the record; do not use its numbers. |
| lay-m.py, lay-m2.py | in/lay/m.py, in/lay/m2.py | Level, brightness and fall measures on sound test lay 1. |
| lay2-m3.py | in/lay2/m3.py | The same on test lay 2. |
| lay3-m3.py | in/lay3/m3.py | The same on test lay 3. |
| seq1-m4.py | in/seq1/m4.py | Sequence 1 sound lay measure (the same bytes served lays 2 and 3 as m5.py). |
| seq1b-m6.py | in/seq1b/m6.py | Sequence 1 sound lay measure, second form (the same bytes served lay 3). |

The later sound measures (per-frame level, the click test of T100, tests A and B, join steps) were typed in place and were never saved as files.
