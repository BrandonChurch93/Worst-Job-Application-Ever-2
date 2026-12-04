# per-pixel straight-line guess of the counts at other levels, from g2 (cold) and g4 (trial A)
import sys
from PIL import Image
import numpy as np
S='s47/'
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(float)
bx=(572,351,745,406)
yy,xx=np.mgrid[0:540,0:960]; dist=np.hypot(np.maximum(np.maximum(bx[0]-xx,xx-bx[2]),0),np.maximum(np.maximum(bx[1]-yy,yy-bx[3]),0))
red=lambda a:(a[...,0]>140)&(a[...,0]>1.6*a[...,2])
def box(b):
    m=np.zeros((540,960),bool); m[b[1]:b[3],b[0]:b[2]]=True; m[bx[1]-12:bx[3]+13,bx[0]-12:bx[2]+13]=False; return m
M={'low':box((400,440,760,535)),'scorch':box((445,440,760,517)),'east':box((760,180,960,440))}
vb=np.zeros((540,960),bool); vb[230:430,480:760]=True; M['veins']=vb&(dist>35)
cur=lambda f:0.5**(max(0,(f-10070)/300-0.12)/0.44)
H2={10250:0.469,10310:0.343,10370:0.25}
def guess(hold,vhold,stil=0.7):
    out={}
    for f in (10250,10310,10370):
        a=L('g2',f); b=L('g4',f); j=L('b14',f); c=cur(f)
        hA=0.5+0.5*c; h=hold+(1-hold)*c; t=(h-c)/(hA-c)
        vA=0.7*(0.85+0.15*c); v0=0.7*c; v=stil*(vhold+(1-vhold)*c); tv=(v-v0)/(vA-v0)
        g=np.clip(a+t*(b-a),0,255); gv=np.clip(a+tv*(b-a),0,255)
        out[f]={k:(int((red(gv if k=='veins' else g)&m).sum()),int((red(j)&m).sum())) for k,m in M.items()}
        out[f]['veins@bed']=(int((red(g)&M['veins']).sum()),out[f]['veins'][1])
    return out
for hold,vhold,stil in [tuple(float(x) for x in s.split(',')) for s in sys.argv[1:]]:
    o=guess(hold,vhold,stil); print('hold',hold,'veinHold',vhold,'stilled',stil)
    for k in ('low','scorch','east','veins','veins@bed'): print('  %-9s'%k,' '.join('%5d [%5d] %+5d'%(o[f][k][0],o[f][k][1],o[f][k][0]-o[f][k][1]) for f in o))
