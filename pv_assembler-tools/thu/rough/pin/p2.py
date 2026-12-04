#!/usr/bin/env python3
# p2.py : writes pin/pass2-0330.json (the pinball rough pass 2 called for 3:30) from the table below. Edit the table, run, then python3 rough.py pin/pass2-0330.json
import json
A = '/home/user/.perplexity/attachments/'
NOTE = 'the door and the triple kick come beside this pass as files of their own, drawn at every frame'
P3 = (A + '450ede359503410f9a06d11815b82cb1/pin_s03-pass2-piece3-n472-604.mp4', 472, 23)
segs = [{"held": "/tmp/thu/p55/out/preview55-silent-words-crf28.mp4", "from": 3180, "to": 3510, "step": 6, "note": NOTE},
 {"piece": A + "d6b3ce77872449578e2eeedec7ac73b6/piece-1-rough-2b-n000-282-every6.mp4", "n0": 0, "count": 48},
 {"piece": A + "1bdd297620ec4e338776e09eb8c4c93e/pinball-pass2-piece2-n286-466.mp4", "n0": 286, "count": 31}]
if P3: segs.append({"piece": P3[0], "n0": P3[1], "count": P3[2]})
else: segs.append({"piece": A + "cc284a5c1ba74894a9a358d2205759d5/pin_s03-rough-2-n558-810.mp4", "n0": 558, "count": 43, "counter": "n", "tag": "piece 3", "note": "piece 3 is late: shown as it stood for pass 1, on its older clock", "note_for": 43})
segs += [{"piece": A + "81836f44ca3049e0b33c62ee243a2e66/piece4-pass2b-n608-884.mp4", "n0": 608, "count": 47},
 {"piece": A + "994923e796024d4ea22d7a1b20ddbb7b/pinball-pass2-piece5-n888-1044.mp4", "n0": 888, "count": 27, "only": [888, 960]},
 {"piece": "/tmp/thu/rough/pin/jackpot-11-pictures.mp4", "n0": 964, "count": 11},
 {"piece": A + "994923e796024d4ea22d7a1b20ddbb7b/pinball-pass2-piece5-n888-1044.mp4", "n0": 888, "count": 27, "only": [1026, 1044]},
 {"held": "/tmp/thu/p55/out/preview55-silent-words-crf28.mp4", "from": 5334, "to": 6320, "step": 6}]
json.dump({"out": "/tmp/thu/rough/pin/pinball-rough-pass-2_five-pieces-and-the-jackpot_every-sixth-frame_silent.mp4", "segments": segs}, open('/tmp/thu/rough/pin/pass2-0330.json', 'w'), indent=1)
print('plan written;', 'piece 3:', 'IN' if P3 else 'LATE (pass 1 file, noted)')
