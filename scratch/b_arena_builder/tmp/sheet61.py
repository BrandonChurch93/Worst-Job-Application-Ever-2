from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
def lum(x): return 0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2]
T=sys.argv[1] if len(sys.argv)>1 else '-f4'
W=1400; LB=16; HEAD=44; CR=190
s=Image.new('RGB',(W,HEAD+LB+540+LB+CR),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 61: FRAME 9135 (lens row roar), DARK ROOM (room light 1.0). Whole frame at HALF size, cut B at REAL size. Draft tier. NOT PUSHED, NOT COMMITTED (working tree over local 26b5c471).',font=font(12),fill=(240,240,240))
d.text((6,24),'Scratch join: wreck 1830147b, camera-arrowat fb655c61. Mine: lava, flames, slab walls. Not mine: boss, rubble, cannon rings, wedges on the button rim. Uncommitted jets are in it. BELOW THE BAR.',font=font(12),fill=(255,170,150))
def lab(x,y,w,t,c=(255,220,150)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
N=(140,255,140); G=(190,190,190)
R=(1260,824,1700,1080)
full=o('/tmp/s197-9135%s.png'%T); ns=o('/tmp/s197-9135%sns.png'%T)
y0=HEAD
s.paste(full.resize((960,540),Image.LANCZOS),(0,y0+LB))
d.rectangle((R[0]/2,y0+LB+R[1]/2,R[2]/2-1,y0+LB+R[3]/2-1),outline=(120,255,120))
lab(0,y0,960,'9135 WHOLE FRAME, half size, all on. Green box: cut B (x 1260..1700, y 824..1080). Button keep ON for the whole fight.',N)
# band numbers
e=np.asarray(ns).astype(float); bx=(1375,880,1530,1070); l=lum(e[bx[1]:bx[3],bx[0]:bx[2]]); p=np.percentile(l,[5,50,95]).round(0)
lab(960,y0,440,'B, flames ON, real size',N); s.paste(full.crop(R),(960,y0+LB))
lab(960,y0+LB+256,440,'B, tongues hidden. Band lum p5 %d, p50 %d, p95 %d (sheet 60: 91, 159, 220)'.replace('Band lum','Lum')%tuple(p),N); s.paste(ns.crop(R),(960,y0+LB+256+LB))
# counts on the face
y1=HEAD+LB+540
boxes={9112:(740,690,1100,860),9135:(660,640,1060,880),9143:(640,680,1060,860)}
x=0; cw=W//3
for F,b in boxes.items():
    on=o('/tmp/s197-%d%s.png'%(F,T)); off=o('/tmp/s197-%d%soff.png'%(F,T))
    a=np.asarray(on).astype(int); c=np.asarray(off).astype(int)
    org=(c[...,0]>150)&(c[...,1]>50)&(c[...,1]<170)&(c[...,2]<90)&(c[...,0]>1.5*c[...,1])
    face=np.zeros_like(org); face[b[1]:b[3],b[0]:b[2]]=org[b[1]:b[3],b[0]:b[2]]
    ch=(np.abs(a-c).max(2)>6)&face
    print(F,'face px',face.sum(),'changed',ch.sum())
    cr=on.crop(b); k=min(cw/cr.size[0],(CR-0)/cr.size[1]); cr=cr.resize((int(cr.size[0]*k),int(cr.size[1]*k)),Image.LANCZOS)
    s.paste(cr,(x+(cw-cr.size[0])//2,y1+LB))
    lab(x,y1,cw,'%d: whole orange face %d px, changed by my lava and flames: %d'%(F,face.sum(),ch.sum()),N if ch.sum()==0 else (255,120,120))
    x+=cw
out='/tmp/c8s-arena-sheet61-9135.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
# the button against the lava: the brightest orange?
a=np.asarray(full).astype(float)
org=(a[...,0]>200)&(a[...,1]>70)&(a[...,1]<150)&(a[...,2]<70)
print('frame mean',a.mean((0,1)).round(0),'px with G>170 and R>230 (yellow or paler):',((a[...,1]>170)&(a[...,0]>230)).sum())
