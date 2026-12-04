from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
def lum(x): return 0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2]
T=sys.argv[1]
W=1400; LB=16; HEAD=40; CR=190
s=Image.new('RGB',(W,HEAD+LB+540+LB+CR),(16,16,18)); d=ImageDraw.Draw(s)
def tx(y,t,c):
    assert d.textlength(t,font=font(12))<=W-12,(t,d.textlength(t,font=font(12)))
    d.text((6,y),t,font=font(12),fill=c)
tx(4,'ARENA sheet 63: FRAME 9135 (lens row roar), DARK ROOM (room light 1.0). Flames in a NEW BUILD (puffs, not cards). Whole frame HALF size, cuts REAL size. Draft tier. NOT PUSHED, NOT COMMITTED.',(240,240,240))
tx(22,'Working tree over local 26b5c471. Scratch join: wreck 1830147b, camera-arrowat fb655c61. Not mine: boss, rubble, cannon rings, button. Uncommitted jets are in it. BELOW THE BAR.',(255,170,150))
def lab(x,y,w,t,c=(140,255,140)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
R=(1260,824,1700,1080); L=(0,760,700,950); F=(880,150,1580,340)
full=o('/tmp/s197-9135%s.png'%T); ns=o('/tmp/s197-9135%sns.png'%T)
cnt={}
boxes={9112:(740,690,1100,860),9135:(660,640,1060,880),9143:(640,680,1060,860)}
for Fr,b in boxes.items():
    a=np.asarray(o('/tmp/s197-%d%s.png'%(Fr,T))).astype(int); c=np.asarray(o('/tmp/s197-%d%soff.png'%(Fr,T))).astype(int)
    org=(c[...,0]>150)&(c[...,1]>50)&(c[...,1]<170)&(c[...,2]<90)&(c[...,0]>1.5*c[...,1])
    face=np.zeros_like(org); face[b[1]:b[3],b[0]:b[2]]=org[b[1]:b[3],b[0]:b[2]]
    dd=np.abs(a-c).max(2)
    cnt[Fr]=(int(((dd>6)&face).sum()),int(face.sum()),int(dd[face].max()))
print(cnt)
y0=HEAD
s.paste(full.resize((960,540),Image.LANCZOS),(0,y0+LB))
for bx,col in ((R,(120,255,120)),(L,(255,220,120)),(F,(120,200,255))):
    d.rectangle((bx[0]/2,y0+LB+bx[1]/2,bx[2]/2-1,y0+LB+bx[3]/2-1),outline=col)
lab(0,y0,960,'9135 WHOLE FRAME, half size. Orange face changed by my lava and flames (over 6 levels): 9112 %d of %d, 9135 %d of %d, 9143 %d of %d.'%(cnt[9112][0],cnt[9112][1],cnt[9135][0],cnt[9135][1],cnt[9143][0],cnt[9143][1]),(140,255,140) if sum(v[0] for v in cnt.values())==0 else (255,120,120))
e=np.asarray(ns).astype(float); l=lum(e[880:1070,1375:1530]); p=np.percentile(l,[5,50,95]).round(0)
lab(960,y0,440,'Cut B (green), flames ON, real size'); s.paste(full.crop(R),(960,y0+LB))
lab(960,y0+LB+256,440,'B, flames hidden. Lum p5 %d, p50 %d, p95 %d (61: 58, 117, 184)'%tuple(p)); s.paste(ns.crop(R),(960,y0+LB+256+LB))
y1=HEAD+LB+540
lab(0,y1,700,'Lower left (yellow box), real size: the near flame, blurred by the lens\'s depth of field',(255,220,120)); s.paste(full.crop(L),(0,y1+LB))
lab(700,y1,700,'Far flames (blue box), real size',(120,200,255)); s.paste(full.crop(F),(700,y1+LB))
out='/tmp/c8s-arena-sheet63-flames9135.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(full).astype(int); b=np.asarray(ns).astype(int); m=np.abs(a-b).max(2)>40; px=a[m]
print('flame px',m.sum(),'pale (G>0.7R):',round(float((px[:,1]>0.7*px[:,0]).mean()),3),'dark red (G<0.35R):',round(float((px[:,1]<0.35*px[:,0]).mean()),3))
