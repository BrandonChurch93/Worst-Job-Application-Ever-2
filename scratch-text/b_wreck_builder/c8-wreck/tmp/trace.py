# trace.py: ON (g18,g19,g20) beside OFF (o1,o2,o3) on the strip, in walk.py's boxes and mask: red px ON, OFF, and what the heat adds (ON less OFF); each rise of ON traced.
import sys, os, json
sys.path.insert(0,'/home/user/workspace/wja-scratch/c8/wreck/tmp')
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
def find(f,ds):
    for d in ds:
        p=S+d+'/f%d.png'%f
        if os.path.exists(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
red=lambda a:(a[...,0]>140)&(a[...,0]>1.6*a[...,2])
bx=(572,351,745,406)
him=np.zeros((540,960),bool)
for b_ in json.load(open('/tmp/wreck-walk.json'))['boxes'].values(): him[max(0,b_[1]-24):b_[3]+25,max(0,b_[0]-24):b_[2]+25]=True
base=np.ones((540,960),bool); base[bx[1]-12:bx[3]+13,bx[0]-12:bx[2]+13]=False; base&=~him
def box(b):
    m=np.zeros((540,960),bool); m[b[1]:b[3],b[0]:b[2]]=True; return m&base
R={'whole':base,'low':box((400,440,760,535)),'east':box((760,180,960,440)),'veins':box((480,230,760,430))}
fs=list(range(10230,10381,10)); ON={f:find(f,('g18','g19','g20')) for f in fs}; OFF={f:find(f,('o1','o2','o3')) for f in fs}; J={f:find(f,('b14',)) for f in fs}
print('frame | '+' | '.join('%s ON OFF added'%k for k in R)+' | join whole')
T={}
for f in fs:
    row=[]
    for k,m in R.items():
        on=int((red(ON[f])&m).sum()); off=int((red(OFF[f])&m).sum()) if OFF[f] is not None else None
        T[(f,k)]=(on,off); row.append('%d %s %s'%(on,off if off is not None else '-',on-off if off is not None else '-'))
    print(f,'|',' | '.join(row),'|',int((red(J[f])&base).sum()) if J[f] is not None else '-')
print()
for k,m in R.items():
    for i in range(1,len(fs)):
        f0,f1=fs[i-1],fs[i]
        if T[(f1,k)][0]>T[(f0,k)][0]:
            s='%s rises %d on %d (from %d)'%(k,T[(f1,k)][0]-T[(f0,k)][0],f1,f0)
            if OFF[f0] is not None and OFF[f1] is not None:
                same0=np.abs(ON[f0]-OFF[f0]).max(axis=2)<=5; same1=np.abs(ON[f1]-OFF[f1]).max(axis=2)<=5
                g=red(ON[f1])&~red(ON[f0])&m; l=red(ON[f0])&~red(ON[f1])&m
                # px newly red: where ON equals OFF on the later frame (not the heat's) and where it does not
                s+=': OFF moves %+d; newly red px %d, of them %d where ON equals OFF within 5 levels (not the heat\'s) and %d where the heat adds; px no longer red %d, of them %d where the heat added'%(T[(f1,k)][1]-T[(f0,k)][1],g.sum(),(g&same1).sum(),(g&~same1).sum(),l.sum(),(l&~same0).sum())
                # the heat's own px that were covered on the earlier frame by something both ON and OFF show (a wisp): OFF changed there too
                dOFF=np.abs(OFF[f1]-OFF[f0]).max(axis=2)>8
                s+='; of the newly red px where the heat adds, %d lie where OFF itself changed by over 8 levels between the two frames'%((g&~same1&dOFF).sum())
            else: s+=': no OFF frame for the pair'
            print(s)
            if OFF[f0] is not None and OFF[f1] is not None and (g&~same1).sum():
                ys,xs=np.nonzero(g&~same1); print('     the heat\'s newly red px lie in x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max()))
