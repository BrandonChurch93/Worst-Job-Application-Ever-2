from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
T='d14'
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
VIEW=open('/tmp/view66.txt').read().strip()
# sheet 66
s,d=mk(HEAD+LB+190+LB+540)
tx(d,4,'ARENA sheet 66: FRAMES 9131 to 9139 (lens row roar), DARK ROOM (room light 1.0). Flames, another pass on the drop build. Draft tier. NOT PUSHED, NOT COMMITTED.',(240,240,240))
tx(d,22,'Working tree over local 26b5c471. Scratch join: wreck 1830147b, camera-arrowat fb655c61. Not mine: boss, rubble, cannon, button. No rule hides a flame. My view: '+VIEW,(255,170,150))
y=HEAD
lab(d,0,y,W,'(d) Near flame, all nine frames 9131 to 9139, HALF size (each 150 by 190 of a cut 300 by 380)',(255,220,120))
for i,f in enumerate(range(9131,9140)):
    s.paste(F(f).crop((0,460,300,840)).resize((150,190),Image.LANCZOS),(i*155+2,y+LB)); d.text((i*155+6,y+LB+2),str(f),font=font(10),fill=(255,255,255))
y+=LB+190
lab(d,0,y,960,'(g) Whole frame 9135, HALF size: the flames against the boss and against him',(200,200,200)); s.paste(F(9135).resize((960,540),Image.LANCZOS),(0,y+LB))
lab(d,960,y,220,'(a)(b) Near flame 9133, REAL',(255,220,120)); s.paste(F(9133).crop((60,470,280,830)),(960,y+LB))
lab(d,1180,y,220,'Near flame 9135, REAL',(255,220,120)); s.paste(F(9135).crop((60,470,280,830)),(1180,y+LB))
lab(d,960,y+LB+360,440,'(h) Cut B 9135, REAL: the hot line in the tears',(255,160,120)); s.paste(F(9135).crop((1300,900,1740,1048)),(960,y+LB+360+LB))
out='/tmp/c8s-arena-sheet66-flames.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
# sheet 66b
s,d=mk(24+LB+480)
tx(d,4,'ARENA sheet 66b: 9135 and 9131, 9137, 9139, DARK ROOM. REAL size. Far flames with the sky above them (smoke), and the near flame early and late. NOT PUSHED, NOT COMMITTED.',(240,240,240))
y=24
lab(d,0,y,700,'(e)(f) Far flames 9135, REAL, with the sky above: smoke as thin dark threads',(120,200,255)); s.paste(F(9135).crop((880,0,1580,480)),(0,y+LB))
for i,f in enumerate((9131,9137,9139)):
    lab(d,700+i*233,y,233,'(c) Near flame %d, REAL'%f,(255,220,120)); s.paste(F(f).crop((50,360,283,840)),(700+i*233,y+LB))
out='/tmp/c8s-arena-sheet66b-far.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(F(9135)).astype(int); b=np.asarray(o('/tmp/s197-9135-q3nf.png')).astype(int); m=np.abs(a-b).max(2)>40; px=a[m]
print('flame px',m.sum(),'pale (G>0.7R):',round(float((px[:,1]>0.7*px[:,0]).mean()),3),'dark red (G<0.35R):',round(float((px[:,1]<0.35*px[:,0]).mean()),3))
c=np.asarray(o('/tmp/s197-9135-p6off.png')).astype(int)
org=(c[...,0]>150)&(c[...,1]>50)&(c[...,1]<170)&(c[...,2]<90)&(c[...,0]>1.5*c[...,1])
face=np.zeros_like(org); face[640:880,660:1060]=org[640:880,660:1060]
dd=np.abs(a-c).max(2); print('Submit face 9135: changed',int(((dd>6)&face).sum()),'of',int(face.sum()))
# frame to frame: the largest change of the near flame's cut between two frames
prev=None
for f in range(9131,9140):
    x=np.asarray(F(f).crop((0,460,300,840))).astype(int)
    if prev is not None: print(f-1,'to',f,'px changed over 40 levels in the near cut:',int((np.abs(x-prev).max(2)>40).sum()))
    prev=x
