from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1600; LB=16; HEAD=44; CW,CH=400,280
box=(941,577,1341,857)
s=Image.new('RGB',(W,HEAD+2*(CH+LB)),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 59: WHOSE IS THE TWIN PUFF ON THE BUTTON\'S RIM? Frame 10106, switch draws, REAL SIZE cuts x 941..1341, y 577..857. Nothing of mine changed by these; draft tier; NOT PUSHED.',font=font(12),fill=(240,240,240))
d.text((6,24),'Drawn in the DARK ROOM as it clears (room light 0.244 at 10106). Scratch join: wreck helper head 1830147b, camera fb655c61; my tree with the wisps thinning in. Each tile hides the named layers only.',font=font(10),fill=(200,200,200))
def lab(x,y,w,t,c=(255,220,150)):
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
T=[('-all','1 AS IT IS, every layer',(180,180,180)),
   ('-nowisps','2 only MY wisps off (arena-wisps): puff stays',(255,220,150)),
   ('-norest','3 all MY lava and fire, pillars, feet, bar, sky off: puff stays',(255,220,150)),
   ('-nowreck','4 wreck, wounds, warning off: puff stays',(255,220,150)),
   ('-nofinish','5 finish layers and crater off: puff stays',(255,220,150)),
   ('-nofightfx','6 fight-fx off: puff stays',(255,220,150)),
   ('-nolook1fx','7 only boss-look1-fx off: PUFF AND WHITE MARK GONE',(140,255,140)),
   ('-nobossfx','8 the whole boss off (the button is its body): gone too',(180,180,180))]
for i,(t,l,c) in enumerate(T):
    x=(i%4)*CW; y=HEAD+(i//4)*(CH+LB)
    s.paste(o('/tmp/s197-10106%s.png'%t).crop(box),(x,y)); lab(x,y+CH,CW,l,c)
s.save('/tmp/c8s-arena-sheet59-puff.png',optimize=True); print(s.size,s.size[0]*s.size[1]/1e6)
a=np.asarray(o('/tmp/s197-10106-all.png')).astype(int); b=np.asarray(o('/tmp/s197-10106-nolook1fx.png')).astype(int); w=np.asarray(o('/tmp/s197-10106-nowisps.png')).astype(int)
df=(np.abs(a-b).max(2)>6)
print('whole frame px changed by boss-look1-fx off',df.sum(),'in the cut',df[577:857,941:1341].sum())
org=(b[...,0]>200)&(b[...,1]>70)&(b[...,1]<140)&(b[...,2]<60)
print('orange face px (no fx)',org[577:857,941:1341].sum(),'of them changed by the fx layer',(df&org)[577:857,941:1341].sum())
dw=(np.abs(a-w).max(2)>6); print('px of the cut changed by my wisps off',dw[577:857,941:1341].sum(),'on orange',(dw&org)[577:857,941:1341].sum())
