import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AO/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/sh5/'
ID='THE SHAVINGS, third make, at the v19 timing (the longer drag off). Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off).'
F='WORST OPEN FAULT, below the bar: against the chrome discs the strips read as discs, and they are few; on 2806 only two are found. Next: on 2806 one lies against his west outline.'
q.row('sheetAO-1.png',[(K+'frame-002806-hd-draft.png','2806, whole at 960','The tooth of 2806: strips with a width, off-white with a grey side, from the line where the discs meet him.'),(K+'frame-002820-hd-draft.png','2820, whole at 960','The tooth of 2820: thrown to both sides, none over his face.')],960,540,1,[('AO-1. '+ID,W),(F,OR)],1)
q.row('sheetAO-2.png',[('/home/user/workspace/scratch/tmp-s2806.png','2806 at film px (a cut of 960 by 540 of the 1920 frame)','Each strip is a curl with a grey side, drawn once.'),('/home/user/workspace/scratch/tmp-s2820.png','2820 at film px','West: one curl over the block. East: three, smeared by their speed, so they look see-through.')],960,540,1,[('AO-2. '+ID,W),(F,OR)],1)
