#!/usr/bin/env python3
# p5.py : writes pin/pass5-0630.json (pinball rough pass 5, called for 6:30 AM MT, pieces by 6:20). Set NEW[k] = (path, n0, count) as the pieces come; a piece not in NEW goes in as it stood in pass 4, and says so.
import json
A = '/home/user/.perplexity/attachments/'
H = '/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'
SIDE = False  # True only if the director says the every-frame files go beside this pass
NOTE = 'files of their own, drawn at every frame, come beside this pass' if SIDE else ''
NEW = {}   # k: (path, n0, count)  PASS 5 CLOCK (T94, director 5:43): length 720; s01 0, s02 200, s03 386, s04 465, s05 604, out 720 (wiring names the head). READ EACH PIECE'S n FROM ITS OWN MAIL.
NEW[3] = (A + '423b848470274574abcaace0685ea1d9/pin_s03-pass5-piece3-n386-464.mp4', 386, 14)  # pin_s03 6:22, md5 b3741f29, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s03-2 fe84a7cb
NEW[2] = (A + '8c9378705c7b4f0ebaaf0a570d4e1a54/pinball-pass5-piece2-n200-380.mp4', 200, 31)  # pin_s02 6:20, md5 804fd4b5, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s02-2 36e7d405
NEW[1] = (A + 'b6623171afd34badb01cca47567911a5/piece-1-rough-5-n000-198-every6.mp4', 0, 34)  # pin_s01 6:21, md5 768fae02, rode wip/scene-pinball-2 ae31344c, head wip/pin_s01-2 515bfedd
NEW[5] = (A + 'b3472975a44e484cbef9449d4c29e1ea/piece5-pass5-d289a140.mp4', 606, 19)  # pin_s05 6:22, md5 59fc3678, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s05-pinball-2 d289a140
NEW[4] = (A + 'ba322076920346bd9ff06b3841861e32/piece4-pass5-n465-603.mp4', 465, 24)  # pin_s04 6:23, md5 8714845b, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s04-2 e4fbb0ac
OLD = {1: [('/home/user/.perplexity/attachments/d27f1db8319c4f8b9efdc8088751c511/piece-1-rough-4b-n000-282-every6.mp4', 0, 48, None)],
       2: [('/home/user/.perplexity/attachments/7eff7ad8839848a69bb5ae4e63ce25f9/pinball-pass4-piece2-n286-466.mp4', 286, 31, None)],
       3: [('/home/user/.perplexity/attachments/16a5a5c829904c31aa00967a3450a633/pin_s03-pass4-piece3-n472-622.mp4', 472, 26, None)],
       4: [('/home/user/.perplexity/attachments/29f31c3bd6d44a779b645f50189c1f4a/piece4-pass4-n628-874.mp4', 628, 42, None)],
       5: [('/tmp/thu/rough/pin/p4-piece5-every-sixth-from-pin_s05-even-frames-n876-996.mp4', 876, 21, None)],}  # pass 4 files, OLD CLOCK (998 frames, base 44b1af2a)
segs = [{"held": H, "from": 3180, "to": 3510, "step": 6, "note": NOTE}]
late = []
for k in range(1, 6):
    if k in NEW:
        p, n0, c = NEW[k]; segs.append({"piece": p, "n0": n0, "count": c})
    else:
        late.append(k)
        for p, n0, c, only in OLD[k]:
            s = {"piece": p, "n0": n0, "count": c, "note": f"piece {k} is late: shown as it stood in pass 4", "note_for": 999}
            if only: s["only"] = only
            segs.append(s)
segs.append({"held": H, "from": 5334, "to": 6320, "step": 6})
json.dump({"out": "/tmp/thu/rough/pin/pinball-rough-pass-5_five-pieces_every-sixth-frame_silent.mp4", "segments": segs}, open('/tmp/thu/rough/pin/pass5-0630.json', 'w'), indent=1)
print('plan written; new:', sorted(NEW), 'late (pass 4 file, noted):', late)
