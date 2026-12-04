import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AR/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='THE LONGER DRAG, TRIAL, fifth make. Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Lens 16 in 100. Length 72 a figure of this tree only.'
F=sys.argv[1]
P=lambda d,f:K+d+'/frame-%06d-hd-draft.png'%f
C=eval(open('/home/user/workspace/scratch/AR/caps.py').read())
def two(n,name,a,b):
    q.row('sheetAR-%d.png'%n,[(a[0],a[1],C[a[1]]),(b[0],b[1],C[b[1]])],960,540,1,[('AR-%d. %s. %s'%(n,name,ID),W),(F,OR)],1)
two(1,'ASK 1, THE SPILL ON HIM, blow 2, off beside on',(P('long26',2832),'2832 off'),(P('long29spill',2832),'2832 on'))
two(2,'ASK 1 and 2, THE SPILL and the closed hands, blow 3',(P('long26',2868),'2868 off'),(P('long29spill',2868),'2868 on'))
two(3,'ASK 6 and ASK 4',(P('long30',2800),'2800'),(P('long30',2835),'2835'))
two(4,'ASK 7 and ASK 3',(P('long30',2840),'2840'),(P('long32',2872),'2872'))
two(5,'ASK 5, THE SWEAT, not built',(P('long30',2884),'2884'),(P('long30',2894),'2894'))
