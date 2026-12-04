# measN.py DIR frame:x:y ... : x against y of one draw, end lens boxes
import sys
from PIL import Image
import numpy as np
D=sys.argv[1]
def L(n): return np.asarray(Image.open(f'{D}/{n}').convert('RGB')).astype(int)
B={'whole':(0,0,960,540),'sky':(0,0,360,120),'his':(0,240,266,540),'cap':(560,310,776,396),'word':(616,346,705,378),'hull':(425,200,901,421),'ground':(260,421,960,540)}
c=lambda d,b,t:int((d[b[1]:b[3],b[0]:b[2]]>=t).sum())
for a in sys.argv[2:]:
    f,x,y=a.split(':'); p=L(f'f{f}-{x}.png'); q=L(f'f{f}-{y}.png'); d=np.abs(p-q).max(2)
    ys,xs=np.nonzero(d>=8); bb=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else None
    print(f,x,'vs',y,' '.join(f"{k} {c(d,v,1)}/{c(d,v,8)}" for k,v in B.items()),'box of 8+',bb,'top row of 1+',int(np.nonzero(d>=1)[0].min()) if (d>=1).any() else None)
    b=B['cap']; yy,xx=np.nonzero(d[b[1]:b[3],b[0]:b[2]]>=8)
    if len(xx): print('   cap 8+: x',xx.min()+b[0],xx.max()+b[0],'y',yy.min()+b[1],yy.max()+b[1],'most',int(d[b[1]:b[3],b[0]:b[2]].max()))
