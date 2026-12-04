from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
CW,CH=440,256; W=3*CW; LB=16; HEAD=44
s=Image.new('RGB',(W,HEAD+3*(CH+LB)),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 60: THE FLAMES AND THE LAVA BESIDE THE HEAVED SLAB, frame 9135 (lens row "roar", 27 frames after STAGE2). REAL SIZE cuts. Draft tier; NOT PUSHED, not committed.',font=font(12),fill=(240,240,240))
d.text((6,24),'Drawn in the DARK ROOM (room light 1.0 at 9135). Scratch join: wreck helper head 1830147b, camera fb655c61; my tree deb6c39a plus uncommitted jets, LAVA.melt, FIRE.ring.steep. The boss as it is.',font=font(10),fill=(200,200,200))
def lab(x,y,w,t,c=(255,220,150)):
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
R=(1260,824,1700,1080); L=(300,824,740,1080)
G=(180,180,180); N=(140,255,140)
rows=[[('-nostand',R,'A1 BEFORE, my flames hidden: the melt is flat faces of one orange',G),('-c6ns',R,'A2 NOW, flames hidden: rafts of crust, the flare in the tears (LAVA.melt)',N),('-c6',None,'A3 NOW, the whole frame small; the two cuts are boxed',N)],
      [('-all',R,'B1 BEFORE, flames on, right cut x 1260..1700, y 824..1080',G),('-c6',R,'B2 NOW, flames on: one card a tongue where the lens looks down on it',N),('-all',None,'B3 BEFORE, the whole frame small',G)],
      [('-all',L,'C1 BEFORE, left cut x 300..740: tongues stand as four-point stars',G),('-c6',L,'C2 NOW: the stars are tongues (FIRE.ring.steep)',N),('-c6ns',None,'C3 NOW, my flames hidden, the whole frame small',N)]]
for j,row in enumerate(rows):
    for i,(t,box,l,c) in enumerate(row):
        x=i*CW; y=HEAD+j*(CH+LB)
        im=o('/tmp/s197-9135%s.png'%t)
        if box: s.paste(im.crop(box),(x,y))
        else:
            sm=im.resize((CW,248),Image.LANCZOS); s.paste(sm,(x,y+4))
            k=CW/1920
            for b in (R,L): d.rectangle((x+b[0]*k,y+4+b[1]*k,x+b[2]*k-1,y+4+b[3]*k-1),outline=(120,255,120))
        lab(x,y+CH,CW,l,c)
s.save('/tmp/c8s-arena-sheet60-flames9135.png',optimize=True); print(s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(o('/tmp/s197-9135-all.png')).astype(int); b=np.asarray(o('/tmp/s197-9135-nostand.png')).astype(int); c=np.asarray(o('/tmp/s197-9135-c6.png')).astype(int); e=np.asarray(o('/tmp/s197-9135-c6ns.png')).astype(int)
def lum(x): return 0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2]
# the melt band in the right cut, flames hidden
bx=(1375,880,1530,1070)
for n,im in (('before',b),('now',e)):
    r=im[bx[1]:bx[3],bx[0]:bx[2]]; l=lum(r)
    print('melt band',n,'mean',r.reshape(-1,3).mean(0).round(0),'lum p5 p50 p95',np.percentile(l,[5,50,95]).round(0))
# the button's orange face: does my flame layer change it?
org=(b[...,0]>200)&(b[...,1]>70)&(b[...,1]<150)&(b[...,2]<70)
ys,xs=np.where(org[500:760,620:1100]); 
dfa=(np.abs(a-b).max(2)>6); dfc=(np.abs(c-e).max(2)>6)
face=np.zeros_like(org); face[560:720,700:1060]=org[560:720,700:1060]
print('orange face px',face.sum(),'changed by my flames BEFORE',(dfa&face).sum(),'NOW',(dfc&face).sum())
