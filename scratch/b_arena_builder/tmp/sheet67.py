from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
T=sys.argv[1]
W=1400; LB=16; HEAD=40
def mk(h):
    s=Image.new('RGB',(W,h),(16,16,18)); return s, ImageDraw.Draw(s)
def tx(d,y,t,c):
    assert d.textlength(t,font=font(12))<=W-12,(t,d.textlength(t,font=font(12)))
    d.text((6,y),t,font=font(12),fill=c)
def lab(d,x,y,w,t,c=(140,255,140)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
F=lambda f: o('/tmp/s197-%d-%s.png'%(f,T))
VIEW=open('/tmp/view67.txt').read().strip()
N=(20,500,320,880)
s,d=mk(HEAD+LB+190+LB+540)
tx(d,4,'ARENA sheet 67: FRAMES 9131 to 9139 (lens row roar), DARK ROOM (room light 1.0). Flames, drop build: many thin tongues that live 5 to 8 frames. Draft tier. NOT PUSHED, NOT COMMITTED.',(240,240,240))
tx(d,22,'Working tree over local 26b5c471. Scratch join: wreck 1830147b, camera-arrowat fb655c61. Not mine: boss, rubble, cannon, button. My view: '+VIEW,(255,170,150))
y=HEAD
lab(d,0,y,W,'Near flame, all nine frames 9131 to 9139, HALF size (each 150 by 190 of a cut 300 by 380)',(255,220,120))
for i,f in enumerate(range(9131,9140)):
    s.paste(F(f).crop(N).resize((150,190),Image.LANCZOS),(i*155+2,y+LB)); d.text((i*155+6,y+LB+2),str(f),font=font(10),fill=(255,255,255))
y+=LB+190
lab(d,0,y,960,'Whole frame 9135, HALF size',(200,200,200)); s.paste(F(9135).resize((960,540),Image.LANCZOS),(0,y+LB))
lab(d,960,y,220,'Near flame 9133, REAL',(255,220,120)); s.paste(F(9133).crop((50,520,270,880)),(960,y+LB))
lab(d,1180,y,220,'Near flame 9135, REAL',(255,220,120)); s.paste(F(9135).crop((50,520,270,880)),(1180,y+LB))
lab(d,960,y+LB+360,440,'Cut B 9135, REAL: the hot line in the tears (a trial)',(255,160,120)); s.paste(F(9135).crop((1300,900,1740,1048)),(960,y+LB+360+LB))
out='/tmp/c8s-arena-sheet67-flames.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
s,d=mk(24+LB+400+LB+300)
tx(d,4,'ARENA sheet 67b: DARK ROOM, REAL size. Three frames in a row of the near flame (9134, 9135, 9136) and the far flames with the sky above them at 9135. NOT PUSHED, NOT COMMITTED.',(240,240,240))
y=24
for i,f in enumerate((9134,9135,9136)):
    lab(d,i*233,y,233,'Near flame %d, REAL'%f,(255,220,120)); s.paste(F(f).crop((40,480,273,880)),(i*233,y+LB))
lab(d,700,y,700,'Far flames 9135, REAL, with the sky above: the smoke',(120,200,255)); s.paste(F(9135).crop((880,60,1580,460)),(700,y+LB))
y+=LB+400
lab(d,0,y,700,'Far flames 9132, REAL',(120,200,255)); s.paste(F(9132).crop((880,160,1580,460)),(0,y+LB))
lab(d,700,y,700,'Far flames 9138, REAL',(120,200,255)); s.paste(F(9138).crop((880,160,1580,460)),(700,y+LB))
out='/tmp/c8s-arena-sheet67b-far.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
import os
if os.path.exists('/tmp/s197-9118-%s.png'%T):
    s,d=mk(24+LB+540+LB+220)
    tx(d,4,'ARENA sheet 67c: the ring of fire after STAGE2 with the same build, DARK ROOM. 9118 whole frame at HALF size; 9160 small. NOT PUSHED, NOT COMMITTED.',(240,240,240))
    y=24
    lab(d,0,y,960,'9118, whole frame, HALF size',(200,200,200)); s.paste(F(9118).resize((960,540),Image.LANCZOS),(0,y+LB))
    lab(d,960,y,440,'9118, REAL size cut',(255,220,120)); s.paste(F(9118).crop(tuple(int(v) for v in open('/tmp/cut9118.txt').read().split())),(960,y+LB))
    y+=LB+540
    lab(d,0,y,420,'9160, whole frame, small (391 by 220)',(200,200,200)); s.paste(F(9160).resize((391,220),Image.LANCZOS),(0,y+LB))
    lab(d,420,y,980,'9160, REAL size cut',(255,220,120)); s.paste(F(9160).crop(tuple(int(v) for v in open('/tmp/cut9160.txt').read().split())),(420,y+LB))
    out='/tmp/c8s-arena-sheet67c-ring.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(F(9135)).astype(int); b=np.asarray(o('/tmp/s197-9135-%snf.png'%T)).astype(int); m=np.abs(a-b).max(2)>40; px=a[m]
print('flame px',m.sum(),'pale (G>0.7R):',round(float((px[:,1]>0.7*px[:,0]).mean()),3),'dark red (G<0.35R):',round(float((px[:,1]<0.35*px[:,0]).mean()),3))
nm=np.zeros_like(m); nm[440:900,0:340]=m[440:900,0:340]; px=a[nm]
print('near flame only: px',nm.sum(),'pale:',round(float((px[:,1]>0.7*px[:,0]).mean()),3),'dark red:',round(float((px[:,1]<0.35*px[:,0]).mean()),3))
c=np.asarray(o('/tmp/s197-9135-p6off.png')).astype(int)
org=(c[...,0]>150)&(c[...,1]>50)&(c[...,1]<170)&(c[...,2]<90)&(c[...,0]>1.5*c[...,1])
face=np.zeros_like(org); face[640:880,660:1060]=org[640:880,660:1060]
dd=np.abs(a-c).max(2); print('Submit face 9135: changed',int(((dd>6)&face).sum()),'of',int(face.sum()))
dd=np.abs(a-b).max(2); print('Submit face 9135 against this build flames off: changed',int(((dd>6)&face).sum()),'of',int(face.sum()))
