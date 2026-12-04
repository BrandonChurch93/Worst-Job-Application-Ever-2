import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AN/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='THE LONGER DRAG, TRIAL, third make. Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Lens 16 in 100. Length 72 a figure of this tree only.'
F=sys.argv[1]
L=lambda f:K+'long21/frame-%06d-hd-draft.png'%f
S=lambda f:K+'long19spill/frame-%06d-hd-draft.png'%f
C=eval(open('/home/user/workspace/scratch/AN/caps.py').read())
def two(n,name,a,b):
    q.row('sheetAN-%d.png'%n,[(a[0],a[1],C[a[1]]),(b[0],b[1],C[b[1]])],960,540,1,[('AN-%d. %s. %s'%(n,name,ID),W),(F,OR)],1)
two(1,'BLOW 3, the hold before and the first frame',(L(2866),'2866'),(L(2867),'2867'))
two(2,'BLOW 3, the second frame and four frames on',(L(2868),'2868'),(L(2872),'2872'))
two(3,'THE SLIP after blow 2',(L(2835),'2835'),(L(2836),'2836'))
two(4,'THE BRACE with the lean, and the flare whole at 960',(L(2820),'2820'),(L(2832),'2832'))
two(5,'CAUGHT, arms thicker, hands smaller, the red of strain',(L(2884),'2884'),(L(2894),'2894'))
two(6,'THE FLARE, SECOND HALF (scratch, off in the other sheets): warm light on him and the page close by',(S(2832),'2832 spill'),(S(2868),'2868 spill'))
