# walk.py DIR [DIR2 ...]: every drawn frame 10230..10380 found in the folders (first folder wins): the red count outside HIS box, by the critic's red rule
# (R > 140 and R > 1.6 B). The region is fixed: the whole tile less the button's box with 12 px round it and less the union, over all these frames, of his figure's
# box grown by 24 px (12 px margin on top of 12 px for his shadow). So no count changes because he moved.
import sys, os, json
sys.path.insert(0,'/home/user/workspace/wja-scratch/c8/wreck/tmp')
from PIL import Image
import numpy as np
import m70
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
dirs=sys.argv[1:]
fr={}
for f in range(10230,10381):
    for d in dirs:
        p=S+d+'/f%d.png'%f
        if os.path.exists(p): fr[f]=p; break
A={f:np.asarray(Image.open(p).convert('RGB')).astype(int) for f,p in fr.items()}
bx=(572,351,745,406)
him=np.zeros((540,960),bool); boxes={}
for f,a in A.items():
    k=m70.arrow(a,a,(572,351,745,405))
    if k is None: print(f,'figure NOT FOUND'); continue
    ys,xs=np.nonzero(k); b=(xs.min(),ys.min(),xs.max(),ys.max()); boxes[f]=b
    him[max(0,b[1]-24):b[3]+25,max(0,b[0]-24):b[2]+25]=True
red=lambda a:(a[...,0]>140)&(a[...,0]>1.6*a[...,2])
base=np.ones((540,960),bool); base[bx[1]-12:bx[3]+13,bx[0]-12:bx[2]+13]=False; base&=~him
def box(b):
    m=np.zeros((540,960),bool); m[b[1]:b[3],b[0]:b[2]]=True; return m&base
R={'whole':base,'low':box((400,440,760,535)),'east':box((760,180,960,440)),'veins':box((480,230,760,430)),'cell':box((700,255,760,285))}
ys,xs=np.nonzero(him); print('his boxes joined: x %d-%d y %d-%d, %d px out of the count'%(xs.min(),xs.max(),ys.min(),ys.max(),him.sum()))
out={}
for f in sorted(A):
    out[f]={k:int((red(A[f])&m).sum()) for k,m in R.items()}
    print(f,' '.join('%s %d'%(k,v) for k,v in out[f].items()),'| him',boxes.get(f))
fs=sorted(out)
for k in R:
    v=[out[f][k] for f in fs]; ups=[(fs[i+1],v[i+1]-v[i]) for i in range(len(v)-1) if v[i+1]>v[i]]
    print(k,'only falls or holds' if not ups else 'RISES at %s'%ups)
json.dump({'boxes':{str(k):[int(x) for x in v] for k,v in boxes.items()},'out':out},open('/tmp/wreck-walk.json','w'))
