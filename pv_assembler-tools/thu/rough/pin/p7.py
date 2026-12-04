#!/usr/bin/env python3
# p7.py : PASS 7, THE 694 CLOCK (base wip/scene-pinball-2 31a17d17; plungerBlow 66, pipeTurn1 660, pipeTurn2 688, out 694; no other name moved; out to /dev/shm/pin7 because / is at the 850 floor). Was p6.py: PASS 6, THE 678 CLOCK (names: launch 64, click1 456, steelHit 510, click2 534, click3 560, s05 562, hqStrike 608, windowsRoof 641, drainIn 656, pipeIn 658, out 678; builder d600ab98 STATED). NEW[k] = (path, n0, count), n from each piece's OWN mail. Was p5.py : writes pin/pass6.json (pinball rough pass 5, called for 6:30 AM MT, pieces by 6:20). Set NEW[k] = (path, n0, count) as the pieces come; a piece not in NEW goes in as it stood in pass 4, and says so.
import json
A = '/home/user/.perplexity/attachments/'
H = '/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'
SIDE = False  # True only if the director says the every-frame files go beside this pass
NOTE = 'files of their own, drawn at every frame, come beside this pass' if SIDE else ''
NEW = {}   # k: (path, n0, count)  PASS 5 CLOCK (T94, director 5:43): length 720; s01 0, s02 200, s03 386, s04 465, s05 604, out 720 (wiring names the head). READ EACH PIECE'S n FROM ITS OWN MAIL.
#OLD5 NEW[3] = (A + '423b848470274574abcaace0685ea1d9/pin_s03-pass5-piece3-n386-464.mp4', 386, 14)  # pin_s03 6:22, md5 b3741f29, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s03-2 fe84a7cb
#OLD5 NEW[2] = (A + '8c9378705c7b4f0ebaaf0a570d4e1a54/pinball-pass5-piece2-n200-380.mp4', 200, 31)  # pin_s02 6:20, md5 804fd4b5, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s02-2 36e7d405
#OLD5 NEW[1] = (A + 'b6623171afd34badb01cca47567911a5/piece-1-rough-5-n000-198-every6.mp4', 0, 34)  # pin_s01 6:21, md5 768fae02, rode wip/scene-pinball-2 ae31344c, head wip/pin_s01-2 515bfedd
#OLD5 NEW[5] = (A + 'b3472975a44e484cbef9449d4c29e1ea/piece5-pass5-d289a140.mp4', 606, 19)  # pin_s05 6:22, md5 59fc3678, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s05-pinball-2 d289a140
#OLD5 NEW[4] = (A + 'ba322076920346bd9ff06b3841861e32/piece4-pass5-n465-603.mp4', 465, 24)  # pin_s04 6:23, md5 8714845b, rode wip/scene-pinball-2 ae31344c as files, head wip/pin_s04-2 e4fbb0ac
#VOID-1c1065fa NEW[5] = (A + '57fe0d180a254979a9c9f0078ccf7e4a/piece5-pass6-8d630d03.mp4', 562, 20)  # pin_s05 7:09, md5 33b8a20b, on green head 1c1065fa as files, head wip/pin_s05-pinball-2 8d630d03
#VOID-1c1065fa NEW[3] = (A + '5e10a042e02841d7b9ca8d310b7957b2/pin_s03-pass6-piece3-n386-464.mp4', 386, 14)  # pin_s03 7:10, md5 318ac10c, on green head 1c1065fa as files, head wip/pin_s03-2 4b90eba0
#VOID-1c1065fa NEW[1] = (A + 'fa5c4ca800ec4e9cbe271a6a38d13a70/piece-1-rough-6-n000-198-every6.mp4', 0, 34)  # pin_s01 7:10, md5 72920e0c, head wip/pin_s01-2 a661cb41 = green head 1c1065fa file for file
#VOID-1c1065fa NEW[2] = (A + '541a01274e764dd58aa2d0d4ca5e53f3/pinball-pass6-piece2-n200-380.mp4', 200, 31)  # pin_s02 7:10, md5 bbdae037, on green head 1c1065fa as files, head wip/pin_s02-2 020c9304; FAULT: arrow dark grey on many pictures; a mended piece may follow
#VOID-1c1065fa NEW[4] = (A + '83d8f8de923941e89165652c78c158c9/piece4-pass6-n465-561.mp4', 465, 17)  # pin_s04 7:11, md5 f040c970, base 1c1065fa, head wip/pin_s04-2 4e7f4a94
#PASS6 NEW[2] = (A + '729e67ba94374ab0839af44293b02312/pinball-pass6-piece2-n200-380-mended.mp4', 200, 31)  # pin_s02 7:24 MENDED, md5 bb14f4cf; PROVISIONAL: rode 1c1065fa + mended kit/table-lights.ts afee56d6 (lights 57cb14f6) IN SCRATCH; stands only if he says wiring's new head differs by that one file; else he redraws
#PASS6 NEW[3] = (A + '5a0ad6679b2243518675a0a4cb9d1e87/pin_s03-pass6b-piece3-n386-464.mp4', 386, 14)  # pin_s03 7:29 DRAWN ANEW, md5 c58129b5; 1c1065fa + table-lights.ts afee56d6 in scratch (differs by that one file only, MEASURED by him); head wip/pin_s03-2 4b90eba0
#PASS6 NEW[4] = (A + 'ae9e5af1140641ed98724f9a99203053/piece4-pass6b-n465-561.mp4', 465, 17)  # pin_s04 7:29 DRAWN ANEW, md5 fdbf5fb5; 1c1065fa + table-lights.ts afee56d6 in scratch + his head wip/pin_s04-2 90ff1a4f (s04/hero.ts 2e1e0d90 over the base)
#PASS6 NEW[1] = (A + '6de64d09cf8e4f51b2adaf9651c86ffd/piece-1-rough-6b-n000-198-every6.mp4', 0, 34)  # pin_s01 7:29 DRAWN ANEW, md5 126a0e0c; head a661cb41 (= 1c1065fa file for file) + table-lights.ts afee56d6 in scratch
#PASS6 NEW[5] = (A + 'eb35a526f7bd4cda8ed0be5ab931d5dc/piece5-pass6-0553fb20.mp4', 562, 20)  # pin_s05 7:31 DRAWN ANEW, md5 9558e129; on 16b787e7 + his two files (hero.ts a6be453e, effects.ts f7b76075)
NEW[1] = (A + '7019805af961461cb47bf3ba0f466996/piece-1-rough-8-n000-198-every6.mp4', 0, 34)  # PASS 7 pin_s01 8:05, md5 15850677; head wip/pin_s01-2 6c715cae = base 31a17d17 file for file
NEW[5] = (A + '8db87efe33754d37bf61db8b9a936cab/piece5-pass7-40defef0.mp4', 564, 22)  # PASS 7 pin_s05 8:06, md5 ed6327e2; head wip/pin_s05-pinball-2 40defef0 (= 31a17d17 + s05/effects.ts fec4f481, s05/hero.ts a6be453e)
NEW[3] = (A + '7f2260d9387444b98ac0cb809b17a0f4/pin_s03-pass7-piece3-n390-462.mp4', 390, 13)  # PASS 7 pin_s03 8:06, md5 75bca2f6; base 31a17d17 alone as files on wip/pin_s03-2 684e17fd
NEW[2] = (A + 'fc46234c53df4cc59197fbcf879cdf62/pinball-pass7-piece2-n204-384.mp4', 204, 31)  # PASS 7 pin_s02 8:06, md5 471cc15f; rode 31a17d17, head wip/pin_s02-2 9bf253fa (tree = base)
NEW[4] = (A + 'f1dfb15531454c9baa5edb1f0fa28963/piece4-pass7-n468-558.mp4', 468, 16)  # PASS 7 pin_s04 8:07, md5 c6a2fff7; head wip/pin_s04-2 d328fdb9, tree = base 31a17d17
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
segs.append({"held": H, "from": 5334, "to": 6320, "step": 6})
json.dump({"out": "/dev/shm/pin7/pinball-rough-pass-7_five-pieces_every-sixth-frame_silent.mp4", "segments": segs}, open('/dev/shm/pin7/pass7.json', 'w'), indent=1)
print('plan written; new:', sorted(NEW), 'MISSING (NOT LAID, no card: tell the director which and the minute):', late)
