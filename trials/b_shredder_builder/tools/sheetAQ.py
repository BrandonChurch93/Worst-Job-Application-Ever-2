import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AQ/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='DAMAGE THAT COUNTS UP, ROUGH FRAMES for the plan, scratch. Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Lens sunk 68 for 50.'
F=sys.argv[1]
P=lambda f:K+'count1/frame-%06d-hd-draft.png'%f
C=eval(open('/home/user/workspace/scratch/AQ/caps.py').read())
def two(n,name,a,b):
    q.row('sheetAQ-%d.png'%n,[(P(a),str(a),C[str(a)]),(P(b),str(b),C[str(b)])],960,540,1,[('AQ-%d. %s. %s'%(n,name,ID),W),(F,OR)],1)
two(1,'After blow 1 and before blow 3',2820,2858)
two(2,'Blow 3 and the last hold',2868,2894)
two(3,'Into the pass with no break',2904,2912)
