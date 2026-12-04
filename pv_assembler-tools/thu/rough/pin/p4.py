#!/usr/bin/env python3
# p4.py : writes pin/pass4-0530.json (pinball rough pass 4, called for 5:30 AM MT). Set NEW[k] = (path, n0, count) as the pieces come; a piece not in NEW goes in as it stood in pass 3, and says so.
import json
A = '/home/user/.perplexity/attachments/'
H = '/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'
SIDE = False  # True only if the director says the every-frame files go beside this pass
NOTE = 'files of their own, drawn at every frame, come beside this pass' if SIDE else ''
NEW = {}   # k: (path, n0, count)  PASS 4 clock (wiring 4:54, base 44b1af2a): s01 0, s02 286, s03 472, s04 627, s05 876, out 998
P1_FALLBACK = (A + '9982aa34a2ae4fbcac681bc41646d50b/piece-1-rough-4-n000-282-every6.mp4', 0, 48)  # pin_s01 5:02, md5 5c20e900, head c759cc7e: FALLBACK ONLY (a new piece 1 on head dd101ffc due ~5:12; if none by 5:22 use this)
NEW[1] = (A + 'd27f1db8319c4f8b9efdc8088751c511/piece-1-rough-4b-n000-282-every6.mp4', 0, 48)  # pin_s01 5:11, md5 7d16b04a, head 67b1e81b on wip/pin_s01; REPLACES 5c20e900
NEW[2] = (A + '7eff7ad8839848a69bb5ae4e63ce25f9/pinball-pass4-piece2-n286-466.mp4', 286, 31)  # pin_s02 5:10, md5 dcf37fb2, head a0721dc0 on wip/pin_s02
NEW[5] = ('/tmp/thu/rough/pin/p4-piece5-every-sixth-from-pin_s05-even-frames-n876-996.mp4', 876, 21)  # every third picture (md5 ecb00ef5) of pin_s05's even-frame film 5:11 (md5 d41aab7d, 61 pictures n 876-996 at 18/s, head 8ce654ab on wip/pin_s05-pinball, stand-in clock, white field ON); labels read n 876, 882 ... 990, 996 (viewed)
NEW[4] = (A + '29f31c3bd6d44a779b645f50189c1f4a/piece4-pass4-n628-874.mp4', 628, 42)  # pin_s04 5:13, md5 13e52e19, head 9248541c on wip/pin_s04; 'stand-in with three steel blows' from kickBack on (T77 g, T81)
NEW[3] = (A + '16a5a5c829904c31aa00967a3450a633/pin_s03-pass4-piece3-n472-622.mp4', 472, 26)  # pin_s03 5:15, md5 77b9e25f, head 7a0ad323 on wip/pin_s03
A3 = A
OLD = {1: [(A3 + '408bc9bf1797475e808569158baea314/piece-1-rough-3-n000-282-every6.mp4', 0, 48, None)],
       2: [(A3 + 'e72fca344d5e4db1b3fab95bf15971be/pinball-pass3-piece2-n286-466.mp4', 286, 31, None)],
       3: [(A3 + '879d1510794e4cde9e229d26f652542f/pin_s03-pass3-piece3-n472-622.mp4', 472, 26, None)],
       4: [(A3 + '3ab22d52e4d949cea6af0da99638aef4/piece4-pass3-n628-880.mp4', 628, 43, None)],   # OLD CLOCK (span 4 then ran to 885)
       5: [(A3 + 'cf971863ad2449c88cffd56cee3b8641/pinball-pass3-piece5-n886-1078-every-sixth-field-ON.mp4', 886, 33, None)]}  # OLD CLOCK (scene then 1,079 frames)
segs = [{"held": H, "from": 3180, "to": 3510, "step": 6, "note": NOTE}]
late = []
for k in range(1, 6):
    if k in NEW:
        p, n0, c = NEW[k]; segs.append({"piece": p, "n0": n0, "count": c})
    else:
        late.append(k)
        for p, n0, c, only in OLD[k]:
            s = {"piece": p, "n0": n0, "count": c, "note": f"piece {k} is late: shown as it stood in pass 3", "note_for": 999}
            if only: s["only"] = only
            segs.append(s)
segs.append({"held": H, "from": 5334, "to": 6320, "step": 6})
json.dump({"out": "/tmp/thu/rough/pin/pinball-rough-pass-4_five-pieces_every-sixth-frame_silent.mp4", "segments": segs}, open('/tmp/thu/rough/pin/pass4-0530.json', 'w'), indent=1)
print('plan written; new:', sorted(NEW), 'late (pass 3 file, noted):', late)
