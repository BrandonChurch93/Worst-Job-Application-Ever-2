import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AU/'
W=(220,220,220); OR=(255,170,60); G=(160,220,160)
K='/home/user/workspace/scratch/keep/'
BOX=(560,120,1360,1040)
sets=[('pass1','AS IT STANDS (the pass)',{2832:'He sinks, the rear lets go and he is kicked west, all in the same frames: 310 px tall over the word (385 on 2830).',2835:'He swings back east and stands up again to 359 px: this spring back is what reads as dough.'}),
      ('kO','WAY 1: STIFF, the sink and one tilt',{2832:'Same sink into the mouth, no kick west, the rear held, straight edges: 360 px tall (394 on 2830).',2835:'One tilt east, eased over 8 frames: 388 px. From 2838 his lean is as it stands; the rear lets go slowly by 2847.'}),
      ('kN','WAY 2: SOFT BODY KEPT, the slats swing with it',{2832:'His body as it stands. Below, each strip of him turns with his bend (2.5 times it): 51,934 px differ, all below the cover.',2835:'The strips fan the other way as he swings back. They are stiff pieces: they turn, they do not curve.'})]
cells=[]
for f in (2832,2835):
    for k,lab,cap in sets:
        p='/tmp/av_%s_%d.png'%(k,f)
        Image.open(K+'%s/frame-%06d-hd-draft.png'%(k,f)).crop(BOX).save(p)
        cells.append((p,'%d %s'%(f,lab),cap[f]))
head=[('AV-1. THE SOFT BODY ON THE SECOND BLOW, 2832 and 2835: as it stands, and two ways. One sheet, draft tier (2 samples a frame), cut x 560 to 1360, y 120 to 1040 of 1920 x 1080, shown at 0.45. TRIAL, UNCOMMITTED, behind the film-only switch, tree c73385a2 over join cb4be3a6 (branch agent/c8s-shredder); local commit 928bf136 has the switch off. Drawn 3:38 to 3:48 PM MT, December 2.',W),
      ('WORST OPEN FAULT (of the scene, not mended here): the moment he is lost, 2902 to 2924, is small, far and without light; the pass as a scene is below the bar. On this sheet: the black club of the west arm on 2832 stands in all three (the rim asked by the critic is not built yet).',OR),
      ('MEASURED: his body is not squashed and hardly bent on the blow (stretch 1.18 on every frame 2827 to 2838; taking the bend and the tremble out changed 0 px on 2832 and 155 px on 2835). What reads as dough is three moves in the same three frames and then their undoing: he sinks 8.7 page px into the mouth (12.7 in 100, the blow itself), the rear he held lets go (0.71 to 0.50 rad), and he is kicked 0.17 rad west and then thrown 0.36 rad east over 5 frames, which stands him up again.',W),
      ('MEASURED, top of his white face over the word SHREDDER in px at 1920, frames 2830 to 2836 and 2838. As it stands: 385, 336, 310, 325, 337, 359, 366, 364 (falls 75 px in two frames, 19 in 100; 24 in 100 from 2829; then rises 56). Way 1: 394, 385, 360, 370, 376, 388, 384, 383 (falls 34 px, 9 in 100; then rises 28 as he tilts upright). The critic asked at most 15 in 100.',G),
      ('WAY 1 changes 2830 to 2847 only, and blow 2 only on this sheet (the same would go to blows 1 and 3 in the next make). WAY 2 changes only the strips below. Both can be had together. STATED: slats that truly curve are not in my reach; the strips are stiff pieces in the acting helper\'s body file.',W)]
q.row('sheetAV-1.png',cells,360,414,3,head,3)
