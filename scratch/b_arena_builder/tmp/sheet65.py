from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
T='d6'
W=1400; LB=16; HEAD=40; RA=380; RB=240
s=Image.new('RGB',(W,HEAD+LB+RA+LB+RB+LB+110),(16,16,18)); d=ImageDraw.Draw(s)
def tx(y,t,c):
    assert d.textlength(t,font=font(12))<=W-12,(t,d.textlength(t,font=font(12)))
    d.text((6,y),t,font=font(12),fill=c)
def lab(x,y,w,t,c=(140,255,140)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
tx(4,'ARENA sheet 65: FRAMES 9131 to 9139 (lens row roar), DARK ROOM (room light 1.0). Flames, try three: the other build (drop bodies). REAL size. Draft tier. NOT PUSHED, NOT COMMITTED.',(240,240,240))
tx(22,'Working tree over local 26b5c471. Scratch join: wreck 1830147b, camera-arrowat fb655c61. Not mine: boss, rubble, cannon, button. No rule hides a flame. My view: BELOW THE BAR (see mail).',(255,170,150))
y=HEAD
N=(0,460,280,840)
for i,f in enumerate((9131,9133,9135,9137,9139)):
    lab(i*280,y,280,'Near flame, %d'%f,(255,220,120)); s.paste(o('/tmp/s197-%d-%s.png'%(f,T)).crop(N),(i*280,y+LB))
y+=LB+RA
lab(0,y,440,'Far flames, try one (sheet 63), 9135',(200,200,200)); s.paste(o('/tmp/s197-9135-p6.png').crop((990,170,1430,410)),(0,y+LB))
lab(440,y,500,'Far flames now, 9135',(120,200,255)); s.paste(o('/tmp/s197-9135-%s.png'%T).crop((955,170,1455,410)),(440,y+LB))
lab(940,y,460,'Cut B now, 9135: the hot line is NOT yet yellow-white',(255,160,120)); s.paste(o('/tmp/s197-9135-%s.png'%T).crop((1300,840,1760,1080)),(940,y+LB))
y+=LB+RB
lab(0,y,1400,'Whole frames small, 9131, 9133, 9135, 9137, 9139 (each 195 by 110): where the flames stand',(200,200,200))
for i,f in enumerate((9131,9133,9135,9137,9139)):
    s.paste(o('/tmp/s197-%d-%s.png'%(f,T)).resize((195,110),Image.LANCZOS),(i*280+42,y+LB))
s=s.crop((0,0,W,y+LB+110-LB)) if False else s
out='/tmp/c8s-arena-sheet65-flames.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(o('/tmp/s197-9135-%s.png'%T)).astype(int); b=np.asarray(o('/tmp/s197-9135-q3nf.png')).astype(int); m=np.abs(a-b).max(2)>40; px=a[m]
print('flame px',m.sum(),'pale (G>0.7R):',round(float((px[:,1]>0.7*px[:,0]).mean()),3),'dark red (G<0.35R):',round(float((px[:,1]<0.35*px[:,0]).mean()),3))
c=np.asarray(o('/tmp/s197-9135-p6off.png')).astype(int)
org=(c[...,0]>150)&(c[...,1]>50)&(c[...,1]<170)&(c[...,2]<90)&(c[...,0]>1.5*c[...,1])
face=np.zeros_like(org); face[640:880,660:1060]=org[640:880,660:1060]
dd=np.abs(a-c).max(2); print('Submit face 9135: changed',int(((dd>6)&face).sum()),'of',int(face.sum()))
