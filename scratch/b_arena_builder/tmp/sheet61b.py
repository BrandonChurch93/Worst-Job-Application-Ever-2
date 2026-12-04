from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1920; LB=16; HEAD=28
s=Image.new('RGB',(W,HEAD+LB+540),(16,16,18)); d=ImageDraw.Draw(s)
a=o('/tmp/s197-9135-clean.png'); b=o('/tmp/s197-9135-c6.png'); ah=o('/tmp/s197-9135-cleanH.png'); bh=o('/tmp/s197-9135-w0H.png')
A=np.asarray(a).astype(int); B=np.asarray(b).astype(int); AH=np.asarray(ah).astype(int); BH=np.asarray(bh).astype(int)
n1=(np.abs(A-B).max(2)>6).sum(); n2=(np.abs(AH-BH).max(2)>6).sum(); n0=(np.abs(AH-BH).max(2)>0).sum()
print(n1,n2,n0)
d.text((6,7),'ARENA sheet 61b: PROOF OF THE LOCAL COMMIT ab786886 (melt and steep; now 26b5c471, same lava and fire files, finish.ts merged). Frame 9135, DARK ROOM, half size, draft tier. Scratch join: wreck 1830147b, camera-arrowat fb655c61. NOT PUSHED.',font=font(12),fill=(240,240,240))
def lab(x,y,w,t,c=(255,220,150)):
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
s.paste(a.resize((960,540),Image.LANCZOS),(0,HEAD+LB)); s.paste(b.resize((960,540),Image.LANCZOS),(960,HEAD+LB))
lab(0,HEAD,960,'LEFT: a clean copy of ab786886 ALONE (no jets). Its shaders compile and draw: lava, rafts, flames are there.',(140,255,140))
lab(960,HEAD,960,'RIGHT: my working tree as on sheet 60 (ab786886 plus uncommitted jets). With the jets\' layers hidden in both: %d px differ by over 6 levels.'%n2,(140,255,140))
out='/tmp/c8s-arena-sheet61b-commit.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
