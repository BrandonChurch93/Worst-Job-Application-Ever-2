import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AG/'
P=lambda f:'/home/user/workspace/scratch/keep/cine33/frame-%06d-hd-draft.png'%f
W=(220,220,220); OR=(255,170,60)
ID='TRIAL behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080.'
F=sys.argv[1]; M=sys.argv[2] if len(sys.argv)>2 else ''
q.row('sheetAG-1.png',[(P(f),str(f),'') for f in range(2455,2486,3)]+[(P(2491),'2491 the bite','')],320,180,4,[('AG-1. THE EASE IN, MENDED (ask b): 2455 to 2485 every third frame and 2491, at 320. '+ID,W),('The aim now trails him north while he carries the sheet down and the eye stands back a little in the middle of the move (lens EASE, 2419 to 2490, one move), then closes on the mouth for the bite (lens PRE).',W),(F,OR)],0)
q.row('sheetAG-2.png',[(P(2491),'2491, the bite, whole at 960',''),(P(2512),'2512, whole at 960: lens HOLD reached','')],960,540,1,[('AG-2. THE WORD\'S ROOM (ask a): 2491 and 2512 whole at 960. '+ID+' Lens PRE (2491, creeping to 2496) stands 342 page px away; from 2496 one eased move back to lens HOLD (388 away), reached on 2512 and held to 2524.',W),(M,W),(F,OR)],0)

q.row('sheetAG-3.png',[(P(2538),'2538, lens ROUND, whole at 960',''),(P(2552),'2552, lens ROUND, whole at 960: in a haul','')],960,540,1,[('AG-3. ROUND WITH THE WORD MENDED (ask c; the Builder\'s word rule): 2538 and 2552 whole at 960. '+ID,W),('The folds of the strained sheet now start under the word: the sheet is flat in the band of the word Resume. Lens ROUND (from the south-west, 44 degrees, 330 away, fov 22) is re-aimed so that his tip and the cutter row are both in; it is reached on 2533 and held to 2579 (46 frames).',W),(F,OR)],0)
from PIL import Image
R='/home/user/workspace/scratch/keep/cine36/frame-002492-hd-review.png'
Image.open(R).crop((560,340,1520,880)).save('/home/user/workspace/scratch/tmp/ag-2492c.png')
q.row('sheetAG-4.png',[(R,'2492 at the REVIEW tier, whole at 960',''),('/home/user/workspace/scratch/tmp/ag-2492c.png','2492 at the REVIEW tier: the drawn pixels of the sheet in the mouth, not enlarged','')],960,540,1,[('AG-4. THE ONE REVIEW FRAME OF 2492 (the Builder\'s yes of 8:45 AM), for the comb check of the soft start. '+ID.replace('draft tier (2 samples)','THIS FRAME AT THE REVIEW TIER'),W),('Lens PRE, 44 degrees. SEEN by me: no comb along the sheet where it goes into the cutters. The torn bits thrown at the bite stand as stepped ghosts (the shutter\'s samples).',W),(F,OR)],0)
fs=[2461,2462,2463,2464,2465,2466,2467,2476,2477,2478,2479,2480,2481,2482]
n={2461:'whole',2462:'cut',2463:'cut',2464:'cut',2465:'cut: a trace',2466:'cut: a trace of 2 rows',2467:'out',2476:'whole, at the edge',2477:'cut',2478:'cut',2479:'cut',2480:'cut',2481:'cut: a trace of 5 rows',2482:'out'}
q.row('sheetAG-5.png',[(P(f),'%d %s'%(f,n[f]),'') for f in fs],320,180,4,[('AG-5. THE COUNT (the critic\'s ask a): every frame 2461 to 2467 and 2476 to 2482, at 320. '+ID,W),('MEASURED on the pixel rows at 1920: Drag and drop your resume here is cut by the top edge on 2462 to 2466, five frames, the last two a trace of the descenders (4 and 2 rows). Browse files is cut on 2477 to 2481, five frames, the last a trace of 5 rows. FIVE on each, one over the rule.',W),(F,OR)],0)
fs=[2533,2539,2545,2551,2557,2563,2569,2575,2579]
q.row('sheetAG-6.png',[(P(f),str(f),'') for f in fs],426,240,3,[('AG-6. ROUND OVER ITS WHOLE HOLD (the critic\'s ask b): every sixth frame 2533 to 2575 and 2579, at 426. '+ID,W),('Lens ROUND, reached on 2533; the machine hauls on 2542 to 2556; the lens whips to the next framing from 2579.',W),(F,OR)],0)
