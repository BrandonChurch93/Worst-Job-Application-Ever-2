# The flood's second showing: goldFloodBySteps held from the third catch on, off beside built, on the door's standing row of the late lens.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
def lum(i): a=np.asarray(i).astype(float); return (0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]).mean()
def pale(i): a=np.asarray(i).astype(int)[300:440,150:830]; return 100.0*((a.min(axis=2)>225)).mean()
BAR=24; TW,TH=680,320; CUT=(150,120,830,440); W=TW*4; rows=4; NOTE=8; H=rows*(BAR+TH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,c,r,label):
    x,y=c*TW,r*(BAR+TH); dr.rectangle((x,y,x+TW-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255))
    sheet.paste(img.crop(CUT),(x,y+BAR))
name=[(560,'doorCatch + 14'),(578,'doorCatch.2 + 14'),(616,'doorCatch.3 + 14'),(660,'doorCatch.4 + 10'),(676,'doorCatch.5 + 14'),(688,'doorCatch.6 + 6'),(690,'goldStrike'),(694,'goldKick')]
for k,(n,w) in enumerate(name):
    r,c=k//2,(k%2)*2; L='ABCD'[r]
    o=im('RWoff',n); b=im('RWon',n)
    tile(o,c,r,f'{L}{c+1} {w}: OFF, pale floor {pale(o):.1f}')
    tile(b,c+1,r,f'{L}{c+2} {w}: BUILT, pale floor {pale(b):.1f}')
Y=rows*(BAR+TH)
notes=["LIGHT KIT, scratch trial goldFloodBySteps in its HELD form, OFF as committed and off in the lay: the gold's flood rises on the first and second catch and holds that level to the win.",
 "Kit cbf52671 on the door's take ce2f2036 through the door's standing row (late lens fc2f7e95, its twenty words on; glass 20.8) and the table kit bd7aad66. A STAND-IN still:",
 "the fire, his glass, the coins and the pay are the light kit's own tree's, NOT the lay's pieces. The lens stands to goldStrike and has begun to sink on goldKick (D3, D4).",
 "Pairs: the same frame OFF (left) and BUILT (right), the six catches in order, each some frames after its catch as labelled (the step has risen by then), then goldStrike and goldKick.",
 "Every tile is a CUT of the draft frame at draft size (scale 1.0): 680 by 320 pixels of 960 by 540, the same cut on every tile: the door, the carpet, both bats' heads and him.",
 "Pale floor = pixels in 100 of the tile's lower 140 rows (the floor before the door) whose red, green and blue are all over 225 of 255, MEASURED on the draft frame.",
 "The kit's levels, MEASURED by probe: OFF the gold light floods whole on the first catch (1.40 to 5.04) and there is no pool. BUILT: gold light 2.01, then 2.61 and held; pool 0.70, then 1.63 and held.",
 "On goldStrike the roof's burst rides on top of either (BUILT: gold light 6.81, 4.76 on goldKick). The question: does the hall still read as rising, and is he anywhere paler than his ground?"]
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
out='/tmp/light-kit-door-flood-held.jpg'
for q in (88,84,80,76,72,68,64):
    sheet.save(out,quality=q,subsampling=0)
    if os.path.getsize(out)<1000000: break
print(sheet.size,q,os.path.getsize(out))
