import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AE/'
P=lambda f:'/home/user/workspace/scratch/keep/cine31/frame-%06d-hd-draft.png'%f
T=lambda n:'/home/user/workspace/scratch/try/%s.png'%n
W=(220,220,220); OR=(255,170,60)
ID='TRIAL behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080. Lens PRE: from the south, 44 degrees off straight down, eye 6 degrees east of south, 332 px away, fov 22; eased in 2419 to 2490.'
F=sys.argv[1]
q.row('sheetAE-1.png',[(P(2491),'2491, the bite, whole at 960. PRE at 44 degrees (my pick)',''),(P(2496),'2496, whole at 960. PRE at 44 degrees','')],960,540,1,[('AE-1. THE LENS BEFORE THE BITE at 44 degrees: 2491 and 2496 whole at 960. '+ID,W),('MEASURED: his face an arrow about 180 px long at 960 on 2491 (asked: 90 or more); SHREDDER whole on both; the title 29.5 px lower at 960 on 2497 than on 2491 (asked: 30; by matching the word, 1 px either way).',W),(F,OR)],0)
q.row('sheetAE-2.png',[(T('ZC40-2491'),'2491 at 40 degrees','first aim, before the lens was moved north'),(T('ZC40-2496'),'2496 at 40 degrees','SHREDDER cut by the bottom edge: out'),(T('ZC48-2491'),'2491 at 48 degrees','first aim'),(T('ZC48-2496'),'2496 at 48 degrees','word whole; the mouth less looked into, he flatter')],960,540,1,[('AE-2. THE SAME LENS AT 40 AND AT 48 DEGREES (ask a): 2491 and 2496. '+ID,W),(F,OR)],1) if False else None
for tag,deg,note in (('2','40','At 40 the mouth is a deeper hollow and SHREDDER is cut by the bottom edge on 2496: out.'),('3','48','At 48 the word has room and he is flatter; the mouth is looked into less.')):
    q.row('sheetAE-%s.png'%tag,[(T('ZC%s-2491'%deg),'2491 at %s degrees, whole at 960'%deg,''),(T('ZC%s-2496'%deg),'2496 at %s degrees, whole at 960'%deg,'')],960,540,1,[('AE-%s. THE SAME LENS AT %s DEGREES (ask a): 2491 and 2496 whole at 960. Drawn with the first aim (target 6 page px farther south than AE-1). '%(tag,deg)+ID,W),(note+' My pick is 44 (AE-1), between the two.',W),(F,OR)],0)
q.row('sheetAE-4.png',[(P(f),str(f),'') for f in range(2492,2500)],472,266,4,[('AE-4. RESUME SINGLE (ask c): every frame 2492 to 2499 at 472. '+ID,W),('The hands: where doubled, draft tier, two samples of one hand in a frame of fast move (ask b); single at the film setting is UNKNOWN until a frame above draft is allowed.',W),(F,OR)],0)
q.row('sheetAE-5.png',[(P(f),str(f),'') for f in (2419,2429,2439,2449,2459,2469,2479,2489)]+[(P(f),str(f),'') for f in range(2523,2531)],320,180,4,[('AE-5. THE EASE IN (2419 to 2489, every tenth) AND THE WHIP (2523 to 2530, every frame), at 320 (ask g). '+ID,W),('Whip: 8 frames, 2523 to 2530, from HOLD to ROUND (near on him and the sheet, 36 degrees). SHREDDER doubled on 2525 only (two samples, in the move) and out of the frame from 2526.',W),(F,OR)],0)
