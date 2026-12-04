import sys; sys.path.insert(0,'/home/user/workspace/scratch')
import numpy as np, fringe3 as F, lens16 as L
from PIL import Image, ImageDraw
on,off=sys.argv[1],sys.argv[2]
k0=F.key(44,0,5,24); k1=F.key(44,0.04,88,36)
B=42.67
for f in (2832,2868):
    c=F.cam(f,k0,k1)
    A=np.asarray(Image.open(f'/home/user/workspace/scratch/keep/{on}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int); O=np.asarray(Image.open(f'/home/user/workspace/scratch/keep/{off}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int)
    d=np.abs(A-O).max(axis=2)
    white=(O.min(axis=2)>200)&(O.max(axis=2)-O.min(axis=2)<25)
    # his white face: white pixels inside the box round him above the lip
    tip=[L.proj(L.M(x,y,z),c) for (x,y,z) in ((-40,-2,25),(40,-2,25),(-45,75,75),(45,75,75))]
    x0=int(min(p[0] for p in tip)); x1=int(max(p[0] for p in tip)); y0=int(min(p[1] for p in tip)); y1=int(max(p[1] for p in tip))
    m=np.zeros_like(white); m[y0:y1,x0:x1]=True
    # page and machine whites are excluded by needing change at all; count on him: white-in-off within box and not page (page is lighter grey ~ 225?) 
    him=white&m
    print(f,'changed >8 at 1920: all',int((d>8).sum()),'| on white px in his box',int((d[him]>8).sum()),'of',int(him.sum()),'| rows of change on him: top',(np.nonzero((d>8)&him)[0].min() if ((d>8)&him).any() else None),'box rows',y0,y1)
    def reg(pts):
        mm=Image.new('L',(1920,1080),0); ImageDraw.Draw(mm).polygon([tuple(L.proj(L.M(*p),c)) for p in pts],fill=255); return np.asarray(mm)>0
    for k,pts in (('word box',[(-28,-26,36),(28,-26,36),(28,-39,36),(-28,-39,36)]),('cover top',[(-B,-22.5,36),(B,-22.5,36),(B,-44,36),(-B,-44,36)]),('front face',[(-B,-44,36),(B,-44,36),(B,-44,0),(-B,-44,0)])):
        mm=reg(pts); print('   ',k,'changed >2:',int((d[mm]>2).sum()),'max',int(d[mm].max()))
