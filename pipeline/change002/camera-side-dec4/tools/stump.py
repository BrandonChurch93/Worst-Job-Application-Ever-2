from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage as nd
fs=list(range(9620,9657))
A=np.stack([np.asarray(Image.open(f'sd791/W4-f{f:06d}.png').convert('RGB')).astype(int) for f in fs])
med=np.median(A,axis=0)
pm=Image.new('L',(960,540),0); ImageDraw.Draw(pm).polygon([(43,383),(140,330),(153,335),(168,480),(165,520),(75,525),(48,400)],fill=255)
stump=np.asarray(pm)>0
dist=nd.distance_transform_edt(~stump)
out=[]
for i,f in enumerate(fs):
    a=A[i]
    mv=(np.abs(a-med).max(2)>45)
    wh=(a.min(2)>185)&(a.max(2)-a.min(2)<30)&mv
    lab,k=nd.label(wh); 
    if k==0: out.append((f,None)); continue
    sz=nd.sum(wh,lab,range(1,k+1)); j=int(np.argmax(sz))+1
    ys,xs=np.nonzero(lab==j)
    l2,k2=nd.label(nd.binary_closing(mv,iterations=1)); ids=set(np.unique(l2[lab==j]))-{0}
    him=np.isin(l2,list(ids))&~stump
    hy,hx=np.nonzero(him); d=dist[him]; m=int(np.argmin(d))
    over=int((np.isin(l2,list(ids))&stump).sum())
    out.append((f,f-566,round(float(d[m]),1),(int(hx[m]),int(hy[m])),(xs.min(),xs.max(),ys.min(),ys.max()),over))
for o in out: print(o)
import pickle; pickle.dump(out,open('stump.pkl','wb'))
