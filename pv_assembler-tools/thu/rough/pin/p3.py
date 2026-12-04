#!/usr/bin/env python3
# p3.py : writes pin/pass3-0430.json (pinball rough pass 3, called for 4:30 AM MT). Set NEW[k] = (path, n0, count) as the pieces come; a piece not in NEW goes in as it stood in pass 2, and says so.
import json
A = '/home/user/.perplexity/attachments/'
H = '/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'
SIDE = False  # True only if the director says the every-frame files go beside this pass
NOTE = 'files of their own, drawn at every frame, come beside this pass' if SIDE else ''
NEW = {}   # k: (path, n0, count)
NEW[1] = (A + '408bc9bf1797475e808569158baea314/piece-1-rough-3-n000-282-every6.mp4', 0, 48)  # pin_s01 4:17, head a648af26 on wip/pin_s01 (base 2f78ffe7, take e204a2fe); md5 f3174926
NEW[2] = (A + 'e72fca344d5e4db1b3fab95bf15971be/pinball-pass3-piece2-n286-466.mp4', 286, 31)  # pin_s02 4:08, head 30f56393 on wip/pin_s02
P3_OLD = (A + '879d1510794e4cde9e229d26f652542f/pin_s03-pass3-piece3-n472-622.mp4', 472, 26)  # pin_s03 4:08, head 8f423822 (old view, the mouth seen from the front) - 'the other choice'
NEW[3] = (A + 'fdf8f3592e0b4675bfe06790153dbf8d/pin_s03-pass3-piece3-n472-622-view-not-yet-seen.mp4', 472, 26)  # pin_s03 4:16 replacement, head ae4baf56, 'view not yet seen'; set NEW[3] = P3_OLD if the director says so by 4:25
NEW[3] = P3_OLD  # THE DIRECTOR 4:15 AM: 'OLD VIEW' - take the 4:08 piece; name it 'piece 3, the firehouse in the old front view, the leaf reads behind him, known'
NEW[4] = (A + '3ab22d52e4d949cea6af0da99638aef4/piece4-pass3-n628-880.mp4', 628, 43)  # pin_s04 4:01, head 567882fc on wip/pin_s04, 'stand-in, no slingWire'
FIELD = 'ON'  # the director 4:14 AM: ON ('white field, rough stand-in, on')
NEW[5] = (A + 'cf971863ad2449c88cffd56cee3b8641/pinball-pass3-piece5-n886-1078-every-sixth-field-' + FIELD + '.mp4', 886, 33)  # pin_s05 4:09, head 4bc8cc07 on wip/pin_s05-pinball
OLD = {1: [(A + 'd6b3ce77872449578e2eeedec7ac73b6/piece-1-rough-2b-n000-282-every6.mp4', 0, 48, None)],
       2: [(A + '1bdd297620ec4e338776e09eb8c4c93e/pinball-pass2-piece2-n286-466.mp4', 286, 31, None)],
       3: [(A + '450ede359503410f9a06d11815b82cb1/pin_s03-pass2-piece3-n472-604.mp4', 472, 23, None)],
       4: [(A + '81836f44ca3049e0b33c62ee243a2e66/piece4-pass2b-n608-884.mp4', 608, 47, None)],
       5: [(A + '994923e796024d4ea22d7a1b20ddbb7b/pinball-pass2-piece5-n888-1044.mp4', 888, 27, [888, 960]),
           ('/tmp/thu/rough/pin/jackpot-11-pictures.mp4', 964, 11, None),
           (A + '994923e796024d4ea22d7a1b20ddbb7b/pinball-pass2-piece5-n888-1044.mp4', 888, 27, [1026, 1044])]}
segs = [{"held": H, "from": 3180, "to": 3510, "step": 6, "note": NOTE}]
late = []
for k in range(1, 6):
    if k in NEW:
        p, n0, c = NEW[k]; segs.append({"piece": p, "n0": n0, "count": c})
    else:
        late.append(k)
        for p, n0, c, only in OLD[k]:
            s = {"piece": p, "n0": n0, "count": c, "note": f"piece {k} is late: shown as it stood in pass 2", "note_for": 999}
            if only: s["only"] = only
            segs.append(s)
segs.append({"held": H, "from": 5334, "to": 6320, "step": 6})
json.dump({"out": "/tmp/thu/rough/pin/pinball-rough-pass-3_five-pieces_every-sixth-frame_silent.mp4", "segments": segs}, open('/tmp/thu/rough/pin/pass3-0430.json', 'w'), indent=1)
print('plan written; new:', sorted(NEW), 'late (pass 2 file, noted):', late)
