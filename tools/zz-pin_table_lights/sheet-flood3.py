# The flood's third showing: goldFloodBySteps with a step on every catch and nothing laid on the floor, off beside the new form, on the door's
# standing row of the late lens; the six steps on one frame; and him before the door glass on goldStrike and goldKick, enlarged.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
arr=lambda i: np.asarray(i).astype(int)
def pale(i): a=arr(i)[300:440,150:830]; return 100.0*((a.min(axis=2)>225)).mean()
def blue(i): a=arr(i)[300:440,150:830]; return 100.0*((a[...,2]>a[...,0]+10)).mean()
def moved(a,b,box): x0,y0,x1,y1=box; d=np.abs(arr(a)[y0:y1,x0:x1]-arr(b)[y0:y1,x0:x1]).max(axis=2); return 100.0*(d>8).mean()
BAR=24; TW,TH=680,320; CUT=(150,120,830,440); W=TW*4; NOTE=10
EW,EH=453,261; ECUT=(340,110,670,300)          # the door, 330 by 190, scale 1.37
HW,HH=680,340; HR=85                           # him, a cut 170 by 85 round his middle, scale 4.0
H=4*(BAR+TH)+(BAR+EH)+(BAR+HH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def bar(x,y,w,label): dr.rectangle((x,y,x+w-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255))
name=[(560,'doorCatch + 14'),(578,'doorCatch.2 + 14'),(616,'doorCatch.3 + 14'),(660,'doorCatch.4 + 10'),(676,'doorCatch.5 + 14'),(688,'doorCatch.6 + 6'),(690,'goldStrike'),(694,'goldKick')]
FLOOR=(150,300,830,440)
for k,(n,w) in enumerate(name):
    r,c=k//2,(k%2)*2; L='ABCD'[r]
    o=im('RWoff',n); b=im('RN',n); x,y=c*TW,r*(BAR+TH)
    bar(x,y,TW,f'{L}{c+1} {w}: OFF, floor blue {blue(o):.0f}, pale {pale(o):.1f}'); sheet.paste(o.crop(CUT),(x,y+BAR))
    bar(x+TW,y,TW,f'{L}{c+2} {w}: NEW, floor blue {blue(b):.0f}, pale {pale(b):.1f}, floor moved {moved(o,b,FLOOR):.1f}'); sheet.paste(b.crop(CUT),(x+TW,y+BAR))
Y=4*(BAR+TH)
steps=[im(f'RN-h{k}',688) for k in (1,2,3,4,5)]+[im('RN',688)]
prev=im('RWoff',688)
for k,s in enumerate(steps):
    x=k*EW
    lab=f'E{k+1} step {k+1} of 6, scale 1.37' + ('' if k==0 else f', door moved {moved(steps[k-1],s,ECUT):.0f}')
    bar(x,Y,EW,lab); sheet.paste(s.crop(ECUT).resize((EW,EH),Image.LANCZOS),(x,Y+BAR))
Y+=BAR+EH
HIM={690:(500,259,37),694:(516,262,46)}
def disc(a,b,c):
    yy,xx=np.mgrid[0:540,0:960]; m=(xx-c[0])**2+(yy-c[1])**2<=c[2]**2
    d=np.abs(arr(a)-arr(b)).max(axis=2); return 100.0*(d[m]>8).mean()
SC=3.0; CW,CH=160,110; k=0
for n,w in ((690,'goldStrike'),(694,'goldKick')):
    c=HIM[n]; box=(c[0]-CW//2,c[1]-CH//2-8,c[0]+CW//2,c[1]+CH//2-8)
    o=im('RWoff',n); b=im('RN',n)
    for t,lab in ((o,f'F{k+1} him on {w}: OFF, scale 3.0'),(b,f'F{k+2} him on {w}: NEW, scale 3.0, his disc moved {disc(o,b,c):.0f}')):
        x=k*HW; bar(x,Y,HW,lab); sheet.paste(t.crop(box).resize((int(CW*SC),int(CH*SC)),Image.LANCZOS),(x+(HW-int(CW*SC))//2,Y+BAR)); k+=1
Y+=BAR+HH
notes=["LIGHT KIT, scratch trial goldFloodBySteps in a NEW form, OFF as committed and off in the lay: a step on EVERY catch, and nothing of it laid on the floor or the carpet.",
 "NEW: the gold light on HQ's front climbs to the lay's own full level in six steps (1.73, 2.15, 2.66, 3.29, 4.07, 5.04; OFF it stands at 5.04 from the first catch), and the hall behind",
 "the door glass fills with deep gold from its ceiling down (0.36, 0.80, 1.32, 1.94, 2.70, 3.60), nothing at the floor where he and the carpet stand. No pool on the floor.",
 "Kit 26c8a1ed on the door's take ce2f2036 through the door's standing row (late lens fc2f7e95, its twenty words on; glass 20.8), table kit bd7aad66. A STAND-IN still: the fire,",
 "his glass, the coins and the pay are the light kit's own tree's, NOT the lay's pieces. OFF is the lay's look. On catches 2 to 6 the tower's floors light in both (the lay's own).",
 "Rows A to D: the same frame OFF (left) and NEW (right), the six catches in order, then goldStrike and goldKick; every tile a CUT at draft size (scale 1.0), 680 by 320 of 960 by 540.",
 "Floor blue = pixels in 100 of the tile's lower 140 rows whose blue stands over their red by more than 10; pale = all three colours over 225; floor moved = pixels in 100 of those",
 "rows that differ from OFF by more than 8 of 255. Row E: ONE frame (doorCatch.6 + 6) drawn six times with the flood as it stands after catch 1 to 6; door moved = pixels in 100 of",
 "that cut differing from the tile before by more than 8. Row F: him before the door glass, enlarged; his disc moved = pixels in 100 inside his rim differing from OFF by more than 8.",
 "The questions: is each of the six catches a step; does the floor keep its blue and the carpet its red; is he found before the door on goldStrike and goldKick; does the door wash out?"]
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
out='/tmp/light-kit-door-flood-six.jpg'
for q in (88,84,80,76,72,68,64,60):
    sheet.save(out,quality=q,subsampling=0)
    if os.path.getsize(out)<1850000: break
print(sheet.size,q,os.path.getsize(out))
