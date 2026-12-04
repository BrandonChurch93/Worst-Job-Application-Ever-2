# Cue sheet: music-cut and music-return (the finish)

By the Builder's order of 4:00 PM MT and his word of 4:17 PM MT, 2 December 2026 (row 144). A first lay no one has heard. Numbering: frames are LIST FRAMES of the present tip, wiring's CUTLIST-a4eee659-seven-and-wait.json (sha256 a949566cdeb9c9117cccfa8271d0de766bf7783c702af422a1bd348ba76466d3; 13,924 frames, with the wait), film frames at 60 a second, counted from 0. The same frames stood on the list of tip 7380374e. They are read again from the 6:00 PM MT list.

Film bars are the drawing: film 42.1 is frame 8477, a bar is 114.3 frames, a beat 28.575. Track bars are what plays. Every figure here is MEASURED from the laid files unless marked.

| Cue | Film frame | Sample of the film | Film bar.beat | Track bar.beat | What happens |
| --- | --- | --- | --- | --- | --- |
| `music-cut` | 12106.02 | 9,684,816 | 73.4 (line at 12106.01) | 80.4 | The track goes silent. A cut with a 10 ms fade, ended on the beat line. One beat (28.575 frames) before the first frame of S would be 12092.4; 80.4 is the nearest beat line, 15 frames before S. |
| (silence) | 12106.02 to 12362 | | 73.4 to 76.1 | none plays | No sample of the track between the cut and the return (largest sample 0.0). S lies here: first frame 12121, end mark 12361.9. |
| `music-return` | 12362 | 9,889,600 | 76.1 less 1.19 frames (the list's finish-fire frame; the drawn line is 12363.19) | 90.1 | The track comes back on the fire at the full laid level (lay gain -5 dB), no ramp, on a downbeat counted back in whole bars from the track's own end. |
| (bars 90 and 91) | 12362 to 12590.6 | | 76.1 to 78.1, each less 1.19 frames | 90.1 to 92.1 | Two whole bars, no loop, no stretch, no fade. Track 91.1 falls on 12476.3. |
| the close | 12590.6 to 12594 | 10,072,480 to 10,075,200 | 78.1 less 1.19 frames (the drawn line is 12591.79) | 92.1 | The one fade allowed: from the end of the last full beat to nothing on the first frame of the walk (the list's finish-walk), 56.7 ms. Nothing of the track from 12594 on. |

Not moved: the fight's anchor (film 42.1 on 8477, HIT2 on 7609), every picture cue, every other sound.

Where the figures come from: `c21/values.json` (`finish`), `c21/working-track.json` (marks and checks), `c24/cut/mix/LAY-RECORD_<name>.json` (`musicCut`, `musicReturn`).
