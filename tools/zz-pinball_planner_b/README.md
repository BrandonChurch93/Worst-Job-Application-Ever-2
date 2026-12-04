# Planner B's files (pinball scene), unread

Pushed on the lead's order 715 (Dec 4, 2026, Mountain Time). Nothing here is imported by the film; nothing here has been read or joined.

- `rp_an.py`: the tool planner B rated the rough passes with. Usage: `python3 rp_an.py film.mp4 outdir prefix`. It cuts every picture of a film out with ffmpeg, measures for each picture the change from the picture before (mean absolute difference of the two grey pictures shrunk to 240 by 135, the burned-in label counted), the share of the picture darker than 18 of 255, and lays the pictures in order on sheets of 25 with those numbers under each. Needs ffmpeg, Pillow and numpy. It writes pictures beside itself; none of them belong in git.
- `pinball-plan-planner-b-1204.md`: planner B's own plan for the pinball scene, as sent to the pinball director at 12:35 AM MT Dec 4. It is one of three plans the director judged; the choreography that was built is the director's, not this file.
