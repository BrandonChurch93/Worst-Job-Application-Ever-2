from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
def lum(x): return 0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2]
T=sys.argv[1]; NS=sys.argv[2]
W=1400; LB=16; HEAD=40; RA=380; RB=186; RC=160
s=Image.new('RGB',(W,HEAD+LB+RA+LB+RB+LB+RC),(16,16,18)); d=ImageDraw.Draw(s)
def tx(y,t,c):
    assert d.textlength(t,font=font(12))<=W-12,(t,d.textlength(t,font=font(12)))
    d.text((6,y),t,font=font(12),fill=c)
def lab(x,y,w,t,c=(140,255,140)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
tx(4,'ARENA sheet 64: FRAME 9135 (lens row roar), DARK ROOM (room light 1.0). Flames, try two of the puffs build. Cuts REAL size. Draft tier. NOT PUSHED, NOT COMMITTED.',(240,240,240))
tx(22,'Working tree over local 26b5c471. Scratch join: wreck 1830147b, camera-arrowat fb655c61. Not mine: boss, rubble, cannon rings, button. Uncommitted jets are in it. BELOW THE BAR.',(255,170,150))
full=o('/tmp/s197-9135-%s.png'%T); ns=o('/tmp/s197-9135-%s.png'%NS)
cnt={}
boxes={9112:(740,690,1100,860),9135:(660,640,1060,880),9143:(640,680,1060,860)}
for Fr,b in boxes.items():
    p='/tmp/s197-%d-%s.png'%(Fr,T)
    import os
    if not os.path.exists(p): p='/tmp/s197-%d-q3.png'%Fr
    a=np.asarray(o(p)).astype(int); c=np.asarray(o('/tmp/s197-%d-p6off.png'%Fr)).astype(int)
    org=(c[...,0]>150)&(c[...,1]>50)&(c[...,1]<170)&(c[...,2]<90)&(c[...,0]>1.5*c[...,1])
    face=np.zeros_like(org); face[b[1]:b[3],b[0]:b[2]]=org[b[1]:b[3],b[0]:b[2]]
    dd=np.abs(a-c).max(2)
    cnt[Fr]=(int(((dd>6)&face).sum()),int(face.sum()),int(dd[face].max()))
print(cnt)
L=(0,560,700,940); R=(1220,700,1920,1080); F=(880,160,1580,160+RB)
e=np.asarray(ns).astype(float); l=lum(e[880:1070,1375:1530]); p=np.percentile(l,[5,50,95]).round(0); print('band',p)
y=HEAD
lab(0,y,700,'Lower left WHOLE, real size. The near flame: a level line across it two thirds down is still there (cause not named yet)',(255,160,120)); s.paste(full.crop(L),(0,y+LB))
lab(700,y,700,'Cut B WHOLE, real size. No flame here now (too near the lens). Flames hidden: band lum p5 %d, p50 %d, p95 %d'%tuple(p)); s.paste(full.crop(R),(700,y+LB))
y+=LB+RA
lab(0,y,700,'Far flames as on sheet 63 (try one), real size',(200,200,200)); s.paste(o('/tmp/s197-9135-p6.png').crop(F),(0,y+LB))
lab(700,y,700,'Far flames now, real size',(120,200,255)); s.paste(full.crop(F),(700,y+LB))
y+=LB+RB
B=(40,640,340,860)
names=(('q1','as on try 1.5: blocks'),('q2nc','smoke columns hidden'),('q3na','ash hidden'),('q3nf','flames hidden: gone'),('q3','nothing under the root'),(T,'now: flame says its depth'))
wv=W//len(names)
for i,(t,n) in enumerate(names):
    lab(i*wv,y,wv,n,(255,220,120)); s.paste(o('/tmp/s197-9135-%s.png'%t).crop(B).resize((218,RC),Image.LANCZOS),(i*wv,y+LB))
out='/tmp/c8s-arena-sheet64-flames9135.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(full).astype(int); b=np.asarray(ns).astype(int); m=np.abs(a-b).max(2)>40; px=a[m]
print('flame px',m.sum(),'pale (G>0.7R):',round(float((px[:,1]>0.7*px[:,0]).mean()),3),'dark red (G<0.35R):',round(float((px[:,1]<0.35*px[:,0]).mean()),3))
