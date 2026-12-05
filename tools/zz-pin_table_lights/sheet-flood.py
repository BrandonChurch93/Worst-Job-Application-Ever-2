# The flood sheet: HQ's gold over the bout at the door, whole from the first catch (off) beside rising a step with each catch (on).
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
def lum(i): a=np.asarray(i).astype(float); return (0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]).mean()
BAR=24; TW,TH=480,270; W=TW*4; rows=3; NOTE=7; H=rows*(BAR+TH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,c,r,label):
    x,y=c*TW,r*(BAR+TH); dr.rectangle((x,y,x+TW-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255))
    sheet.paste(img.resize((TW,TH),Image.LANCZOS),(x,y+BAR))
shots=((560,'doorCatch + 14','0.70'),(578,'doorCatch.2 + 14','1.63'),(616,'doorCatch.3 + 14','2.33'),(660,'doorCatch.4 + 10','3.03'),(676,'doorCatch.5 + 14','3.73'),(688,'doorCatch.6 + 6','4.43'))
for k,(n,name,g) in enumerate(shots):
    r,c=k//2,(k%2)*2; L='ABC'[r]
    o=im('DFoff',n); b=im('DFon',n)
    tile(o,c,r,f'{L}{c+1} {name}: OFF, mean {lum(o):.0f}')
    tile(b,c+1,r,f'{L}{c+2} {name}: ON, pool {g}, mean {lum(b):.0f}')
Y=rows*(BAR+TH)
notes=["LIGHT KIT, scratch trial goldFloodBySteps, OFF as committed and off in the lay: in the bout at HQ's door the gold's flood rises a step with each of the six catches.",
 "Kit d1e49419 on a STAND-IN: the door's take ce2f2036 through the light kit's own tree, lens and old pieces (the fire, his glass and the door's parts are NOT the lay's).",
 "Pairs: the same frame OFF (left) and ON (right), the six catches in order, each 14 frames after its catch (the fourth 10 after, the last 6 after: the next blow comes sooner).",
 "Every tile is the whole draft frame (960 by 540) at half size. Mean = mean brightness of the whole frame, 0 to 255, MEASURED. Pool = the kit's level of the gold pool on the hall's floor.",
 "OFF: HQ's gold light floods whole on the first catch (1.40 to 5.04 in twelve frames) and stands flat; there is no pool on the floor: no catch after the first changes the hall.",
 "ON: the gold light goes 2.01, 2.61, 3.22, 3.78, 4.43, 4.74 and the pool on the floor grows with it. MEASURED: ON is the BRIGHTER side on every pair (the pool outweighs the lower light).",
 "The maker's own doubt: from the third catch (B2, B4, C2, C4) the floor goes to cream and its lines thin out. The question: does the hall read as growing, and where does the floor bleach?"]
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
out='/tmp/light-kit-door-flood-steps.jpg'
for q in (88,84,80,76,72,68,64):
    sheet.save(out,quality=q,subsampling=0)
    if os.path.getsize(out)<1000000: break
print(sheet.size,q,os.path.getsize(out))
