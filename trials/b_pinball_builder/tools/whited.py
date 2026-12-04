import sys,glob,numpy as np
sys.path.insert(0,'/tmp'); import coil3 as c3
from PIL import Image
d=sys.argv[1]; v=list(map(float,sys.argv[2:14])); o={f:(x,y,s) for f,x,y,s in c3.run(v[:6],v[6:])}
out=[]
for f in sorted(glob.glob(d+'/*.png')):
    fr=round(float(f.split('ab-')[1][:-4])*60+4758)
    if fr not in o: continue
    x,y,s=o[fr]
    a=np.asarray(Image.open(f).convert('RGB').resize((180,101),Image.LANCZOS)).astype(int)
    w=a.min(axis=2)>225
    yy,xx=np.mgrid[0:101,0:180]
    disc=((xx-x*180/960)**2+(yy-y*180/960)**2)<=(s*180/960/2)**2
    A=np.asarray(Image.open(f).convert('RGB')).astype(int)
    Y,X=np.mgrid[0:540,0:960]; D=((X-x)**2+(Y-y)**2)<=(s/2)**2
    out.append('%d: place %d,%d size %d  white tile %d  in disc %d  (at 960: in disc %d)'%(fr,x,y,s,int(w.sum()),int((w&disc).sum()),int(((A.min(axis=2)>225)&D).sum())))
print('\n'.join(out))
