import sys, os, json
from PIL import Image
import numpy as np
tag, kind = sys.argv[1], sys.argv[2]
frames=[int(v) for v in sys.argv[3].split(',')]
d=json.load(open('/tmp/r10/row-list-spaced.json'))
out=open('/tmp/r10/row-proof-figures.txt','a')
P=lambda w,f:'/tmp/fl/sd-%s-%s/f%06d.png'%(tag,w,f)
def zones(f):
    r=d[f][2]; ds=sorted([s for s in r if s[0][9:].isdigit()],key=lambda s:s[5]); hd=[s for s in r if s[0]=='heading']
    if len(ds)<2: return None
    k=(ds[-1][5]-ds[0][5])/2/max(1e-6,(ds[-1][1]-ds[0][1])); cy=sum(s[6] for s in ds)/len(ds)/2
    rz=(ds[0][5]/2-60*k, cy-90*k, ds[-1][5]/2+60*k, cy+95*k)
    hz=None; ht=''
    if hd:
        h=hd[0]; hx,hy=h[5]/2,h[6]/2; hz=(hx-h[3]*k/2-10, hy-h[4]*k/2-12, hx+h[3]*k/2+30, hy+h[4]*k/2+12); ht=h[7]
    return k,rz,hz,ht
for f in frames:
    if not (os.path.exists(P('T',f)) and os.path.exists(P('S',f))): out.write('%s %d MISSING\n'%(tag,f)); continue
    T=Image.open(P('T',f)).convert('RGB'); S=Image.open(P('S',f)).convert('RGB')
    x=np.abs(np.asarray(T).astype(int)-np.asarray(S).astype(int)).max(axis=2); yy,xx=np.nonzero(x>0); n=len(xx)
    box=(int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())) if n else None
    line='%s %s played %d unit %s differ %d box %s largest %d by8 %d'%(tag,kind,f,d[f][1],n,box,int(x.max()),int((x>=8).sum()))
    if kind=='five':
        z=zones(f)
        if z:
            k,rz,hz,ht=z; inr=(xx>=rz[0])&(xx<=rz[2])&(yy>=rz[1])&(yy<=rz[3]); inh=np.zeros(n,bool) if hz is None else ((xx>=hz[0])&(xx<=hz[2])&(yy>=hz[1])&(yy<=hz[3])&~inr); e=~inr&~inh
            line+=' | scale %.3f on-row %d on-heading %d elsewhere %d'%(k,int(inr.sum()),int(inh.sum()),int(e.sum()))
            if e.sum(): line+=' elsewhere-box %s'%str((int(xx[e].min()),int(yy[e].min()),int(xx[e].max()),int(yy[e].max())))
            line+=' | row-zone %s heading-S "%s"'%(str([round(v) for v in rz]),ht)
        else: line+=' | fewer than two discs in the list'
    if n and (kind!='five'):
        os.makedirs('/tmp/r10/row-proof-kept',exist_ok=True)
        b=(max(0,box[0]-40),max(0,box[1]-40),min(960,box[2]+40),min(540,box[3]+40))
        T.crop(b).save('/tmp/r10/row-proof-kept/%06d-T.png'%f); S.crop(b).save('/tmp/r10/row-proof-kept/%06d-S.png'%f)
    if kind=='five':
        os.makedirs('/tmp/r10/row-proof-kept',exist_ok=True)
        for w,im in (('T',T),('S',S)): im.resize((320,180),Image.LANCZOS).save('/tmp/r10/row-proof-kept/%06d-%s-small.png'%(f,w))
        for w,im in (('T',T),('S',S)): im.crop((0,0,960,135)).save('/tmp/r10/row-proof-kept/%06d-%s-top.png'%(f,w))
    else:
        T.resize((240,135),Image.LANCZOS).save('/tmp/r10/row-proof-kept/%06d-T-small.png'%f) if os.path.isdir('/tmp/r10/row-proof-kept') or not os.makedirs('/tmp/r10/row-proof-kept') else None
    out.write(line+'\n'); out.flush()
    os.remove(P('T',f)); os.remove(P('S',f))
out.close()
