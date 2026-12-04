import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AL/'
import os; os.makedirs(q.h.OUT,exist_ok=True)
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/cine33/'
for f in (2551,2569):
    Image.open(K+f'frame-00{f}-hd-draft.png').crop((840,440,1160,620)).resize((960,540),Image.NEAREST).save(f'/home/user/workspace/scratch/tmp-g{f}.png')
ID='ROUND of the tug as it stands in v19 (lens of the cine trial, arms and fists the acting helper\'s, unchanged by me). Draft tier, drawn 16:18 UTC, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off).'
F=sys.argv[1]
q.row('sheetAL-1.png',[(K+'frame-002551-hd-draft.png','2551 whole at 960','Haul 1 at its start. Each arm a hoop about as long on the frame as his body, no elbow. His white face and both barbs read.'),(K+'frame-002557-hd-draft.png','2557 whole at 960','Six frames on. He leans back and is foreshortened: the hoops are now longer on the frame than he is. Barbs read, the face less.')],960,540,1,[('AL-1. '+ID,W),(F,OR)],1)
q.row('sheetAL-2.png',[('/home/user/workspace/scratch/tmp-g2551.png','2551, the left fist by the R, the draft frame\'s own px (1920 wide) 3 times enlarged','GAP MEASURED along the rows of the R: 34 px at 1920 (17 at 960) from the fingertip to the stem. The soft shadow of the finger on the sheet ends 19 px from the R.'),('/home/user/workspace/scratch/tmp-g2569.png','2569, the same cut','GAP MEASURED: 22 px at 1920 (11 at 960). The least of the four frames counted is 2563 with 18 px (9 at 960); 2557 has 31.')],960,540,1,[('AL-2. '+ID,W),(F,OR)],1)
