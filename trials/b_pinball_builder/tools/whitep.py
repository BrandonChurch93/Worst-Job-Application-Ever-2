import sys,glob,json,numpy as np
from PIL import Image
d,pj=sys.argv[1],sys.argv[2]
o={r['f']:(r['x'],r['y'],r['size']) for r in map(json.loads,open(pj))}
rows=[]
for f in sorted(glob.glob(d+'/*.png')):
    fr=round(float(f.split('ab-')[1][:-4])*60+4758)
    if fr not in o: continue
    x,y,s=o[fr]
    im=Image.open(f).convert('RGB')
    a=np.asarray(im.resize((180,101),Image.LANCZOS)).astype(int); w=a.min(axis=2)>225
    yy,xx=np.mgrid[0:101,0:180]; disc=((xx-x*180/960)**2+(yy-y*180/960)**2)<=(s*180/960/2)**2
    A=np.asarray(im).astype(int); Y,X=np.mgrid[0:540,0:960]; D=((X-x)**2+(Y-y)**2)<=(s/2)**2
    lum=A.min(axis=2)
    rows.append((fr,int(w.sum()),int((w&disc).sum()),int(((lum>225)&D).sum()),int(((lum>180)&D).sum()),int(np.percentile(lum[D],98)) if D.any() else 0))
for r in rows: print('%d tile180 white %d, in disc %d | at 960 in disc: over 225 %d, over 180 %d, 98th %d'%r)
