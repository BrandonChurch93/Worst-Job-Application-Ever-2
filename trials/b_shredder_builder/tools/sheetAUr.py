import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
import numpy as np
q.h.OUT='/home/user/workspace/scratch/AU/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
F=sys.argv[1]; n=int(sys.argv[2])
def box(f):
    a=np.asarray(Image.open(K+'rev/frame-%06d-hd-review.png'%f).convert('L')).astype(int)
    return BOX[f]
BOX=eval(sys.argv[3])
cells=[]
for f in range(2909,2915):
    for tier,d in (('draft','pass1'),('review','rev')):
        p='/tmp/aur_%d_%s.png'%(f,tier)
        Image.open(K+'%s/frame-%06d-hd-%s.png'%(d,f,tier)).crop(BOX[f]).save(p)
        cells.append((p,'%d %s'%(f,tier),('draft: 2 samples a frame' if tier=='draft' else 'review: 8 samples a frame')))
# order: row of drafts then row of reviews, three frames a row
order=[cells[i] for i in (0,2,4,1,3,5,6,8,10,7,9,11)]
b=BOX[2909]
q.row('sheetAU-%d.png'%n,order,b[2]-b[0],b[3]-b[1],3,[('AU-%d. THE WORD ON THE LENS MOVE, 2909 to 2914, draft above review, crops at 1920 scale (1 px for 1 px). The Builder allowed these six frames at the review tier. TRIAL, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off).'%n,W),(F,OR)],1)
