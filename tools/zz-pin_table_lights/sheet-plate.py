# The plate sheet: a slingshot's plate struck in the dark, with the dark blow's light off, lowered, and whole; and the wall's blow after it.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
def lum(i): a=np.asarray(i).astype(float); return (0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]).mean()
def rgb(i,mask): a=np.asarray(i).astype(float); return ' '.join(f'{a[...,k][mask].mean():.0f}' for k in range(3))
BAR=24; TW,TH=640,360; W=TW*3; rows=5; NOTE=7; H=rows*(BAR+TH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,c,r,label):
    x,y=c*TW,r*(BAR+TH); dr.rectangle((x,y,x+TW-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255))
    sheet.paste(img.resize((TW,TH),Image.LANCZOS),(x,y+BAR))
looks=(('NDoff','switch OFF'),('NDm29','ON, plate 0.12 (built)'),('ND1','ON, whole (as it rode)'))
cut={476:(330,255,730,480),478:(240,290,640,515),482:(300,200,700,425)}
for r,n in enumerate((476,478)):
    st=np.load(f'/tmp/nd-stripe-f{3516+n:06d}.npy'); gr=np.load(f'/tmp/nd-ground-f{3516+n:06d}.npy')
    for k,(d,word) in enumerate(looks):
        i=im(d,n)
        tile(i,k,r*2,f'{"AC"[r]}{k+1} lastKick.2{"" if n==476 else " + 2"}: {word}, mean {lum(i):.1f}')
        tile(i.crop(cut[n]),k,r*2+1,f'{"BD"[r]}{k+1} cut 1.6 times: stripes {rgb(i,st)}, ground {rgb(i,gr)}')
o=im('NDoff2',482); b=im('NDm29',482)
tile(o,0,4,f'E1 policeHit.2: switch OFF, mean {lum(o):.1f}')
tile(b,1,4,f'E2 policeHit.2: ON, the wall keeps its light, mean {lum(b):.1f}')
tile(b.crop(cut[482]),2,4,'E3 cut 1.6 times of E2')
Y=rows*(BAR+TH)
notes=["LIGHT KIT, scratch trial darkBlowsLit, OFF as committed: the blows that fall in the dark (lastKick.2 on the right slingshot's plate, policeHit.2 on the wall) lit as the lit blows are.",
 "Kit d1e49419 (column 2 and row E), with the trial kits for columns 1 and 3, on a STAND-IN: the Street's twelfth take a30ccf4a through the light kit's own tree and lens, NOT the strip's picture.",
 "Rows A, C, E: the whole draft frame (960 by 540) at two thirds. Rows B, D and E3: cuts at 1.6 times draft size. Mean = mean brightness of the whole frame, 0 to 255.",
 "Stripes / ground = mean red green blue of the plate's dark stripes and of its yellow ground, MEASURED on the draft frame over the same pixels in all three columns.",
 "Column 3 is what rode the strip's part: the stripes go to white. Column 2 keeps 0.12 of the plate's glow and half of the blow's light: the stripes keep their dark, the ground its yellow.",
 "With the switch OFF (column 1) the plate is already the brightest thing: his own white light, two balls wide, lights it. The question: does column 2 read as a blow, and is he still found?",
 "Row E: the blow on the wall (no plate there) keeps the whole light; E1 is the same frame with the switch off."]
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
out='/tmp/light-kit-dark-blow-plate.jpg'
for q in (88,84,80,76,72,68,64):
    sheet.save(out,quality=q,subsampling=0)
    if os.path.getsize(out)<1000000: break
print(sheet.size,q,os.path.getsize(out))
