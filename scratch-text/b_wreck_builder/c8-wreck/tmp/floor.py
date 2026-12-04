# floor.py DIR: the floor trial's counts on 10250, 10310, 10370 (whatever of them is drawn) against the join b14, by the critic's red rule.
import sys, os
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
D=sys.argv[1]
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
bx=(572,351,745,406); ab=(566,344,752,418)
yy,xx=np.mgrid[0:540,0:960]; dist=np.hypot(np.maximum(np.maximum(bx[0]-xx,xx-bx[2]),0),np.maximum(np.maximum(bx[1]-yy,yy-bx[3]),0))
vb=np.zeros((540,960),bool); vb[230:430,480:760]=True
red=lambda a:(a[...,0]>140)&(a[...,0]>1.6*a[...,2])
def reg(a,b):
    m=np.zeros((540,960),bool); m[b[1]:b[3],b[0]:b[2]]=True; m[bx[1]-12:bx[3]+13,bx[0]-12:bx[2]+13]=False; return int((red(a)&m).sum())
out={}
for f in (10250,10310,10370):
    if not os.path.exists(S+D+'/f%d.png'%f): continue
    a=L(D,f); j=L('b14',f); dd=np.abs(a-j).max(axis=2)
    def ring(b):
        inb=np.zeros(dd.shape,bool); inb[b[1]:b[3]+1,b[0]:b[2]+1]=True; r=np.zeros(dd.shape,bool); r[b[1]-10:b[3]+11,b[0]-10:b[2]+11]=True; r&=~inb; return int((dd[inb]>0).sum()),int((dd[r]>0).sum())
    wb=dd[89:109,570:751]
    row={'low':(reg(a,(400,440,760,535)),reg(j,(400,440,760,535))),'east':(reg(a,(760,180,960,440)),reg(j,(760,180,960,440))),'veins':(int((red(a)&vb&(dist>35)).sum()),int((red(j)&vb&(dist>35)).sum())),'trench':(reg(a,(300,200,960,540)),reg(j,(300,200,960,540))),'whole':(reg(a,(0,0,960,540)),reg(j,(0,0,960,540)))}
    out[f]=row
    print(f,' '.join('%s %d [%d]%s'%(k,v[0],v[1],'' if v[0]>=v[1] else ' UNDER') for k,v in row.items()),'| cap',ring(bx),'button',ring(ab),'words',int((wb>0).sum()),'| max R near button 60px',int(a[bx[1]-60:bx[3]+60,bx[0]-60:bx[2]+60,0].max()))
fs=sorted(out)
for k in ('low','east','veins','trench','whole'):
    v=[out[f][k][0] for f in fs]; print(k,'falls' if all(v[i]>v[i+1] for i in range(len(v)-1)) else 'DOES NOT FALL',v,'over the join by',[out[f][k][0]-out[f][k][1] for f in fs])
