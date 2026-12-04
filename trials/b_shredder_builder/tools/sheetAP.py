import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AP/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='THE LONGER DRAG, TRIAL, fourth make. Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Lens 16 in 100. Length 72 a figure of this tree only.'
F=sys.argv[1]
P=lambda d,f:K+d+'/frame-%06d-hd-draft.png'%f
C=eval(open('/home/user/workspace/scratch/AP/caps.py').read())
def two(n,name,a,b):
    q.row('sheetAP-%d.png'%n,[(a[0],a[1],C[a[1]]),(b[0],b[1],C[b[1]])],960,540,1,[('AP-%d. %s. %s'%(n,name,ID),W),(F,OR)],1)
two(1,'THE LENS CURE, 2820 old beside new',(P('long22',2820),'2820 old'),(P('long25',2820),'2820 new'))
two(2,'THE LENS CURE, blow 1 and after the slip',(P('long25',2800),'2800'),(P('long25',2840),'2840'))
two(3,'THE LENS CURE on 2858, and ASK 1',(P('long25',2858),'2858'),(P('long25',2872),'2872'))
two(4,'ASK 4, CAUGHT with blunt hooked fists',(P('long25',2884),'2884'),(P('long25',2894),'2894'))
two(5,'THE RIG FIGURES beside, and ASK 5',(P('long25rig',2884),'2884 rig'),(P('long25',2868),'2868'))
two(6,'ASK 6, and blow 2 whole',(P('long25',2835),'2835'),(P('long25',2832),'2832'))
two(7,'ASK 2, THE SPILL (scratch, off in the other sheets), blow 2',(P('long24',2832),'2832 off'),(P('long24spill',2832),'2832 on'))
two(8,'ASK 2, THE SPILL, blow 3',(P('long24',2868),'2868 off'),(P('long24spill',2868),'2868 on'))
