# The strobe sheet: the jackpot's strobe from goldStrike to the pipe on the door's take: off, as built, and at full flash.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
A=lambda i: np.asarray(i).astype(int)
def lum(i): a=A(i).astype(float); return (0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]).mean()
def share(o,b): return 100.0*(np.abs(A(o)-A(b)).max(axis=2)>8).mean()
BAR=24; TW,TH=640,360; W=TW*3; NOTE=7
name={690:'goldStrike',692:'goldStrike + 2',694:'goldKick',700:'flipperThud',708:'drainIn + 2'}
rows=len(name); H=rows*(BAR+TH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,c,r,label):
    x,y=c*TW,r*(BAR+TH); dr.rectangle((x,y,x+TW-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255))
    sheet.paste(img.resize((TW,TH),Image.LANCZOS),(x,y+BAR))
for r,n in enumerate(sorted(name)):
    L='ABCDE'[r]; o=im('DSoff',n); b=im('DSon',n); s=im('DS1',n)
    tile(o,0,r,f'{L}1 {name[n]}: OFF, mean {lum(o):.0f}')
    tile(b,1,r,f'{L}2 {name[n]}: AS BUILT, mean {lum(b):.0f}, changed {share(o,b):.1f} in 100')
    tile(s,2,r,f'{L}3 {name[n]}: FULL FLASH, mean {lum(s):.0f}, changed {share(o,s):.1f} in 100')
Y=rows*(BAR+TH)
notes=["LIGHT KIT, scratch trial jackpotOnGoldStrike, OFF as committed and off in the lay: every lamp strobes from goldStrike to the pipe, 19 frames, board after board down the table.",
 "On a STAND-IN: the door's take ce2f2036 through the light kit's own tree, lens and old pieces (the fire, his glass, the coins and the door's parts are NOT the lay's).",
 "Column 1: the switch OFF, what the lay has. Column 2: the strobe as built (flash 0.5). Column 3: the same at full flash (1.0), the most the lamps can give. Same frame along a row.",
 "Every tile is the whole draft frame (960 by 540) at two thirds. Mean = mean brightness of the whole frame, 0 to 255. Changed = pixels in 100 that differ from column 1 by more than 8 of 255.",
 "MEASURED: the trial changes goldStrike and the two frames after it, and the last frames before the pipe a little; from goldKick + 2 to flipperThud + 4 not one pixel in 100 changes.",
 "At three rounds a second (no faster is offered: flicker) nineteen frames hold one pass, so it is one brighter beat on goldStrike, not a strobe. The maker's pick: leave it off.",
 "The question: does column 2 or 3 give the win anything column 1 lacks, and does the brighter goldStrike in column 3 wash him, the door or the floor he rolls on?"]
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
out='/tmp/light-kit-door-strobe.jpg'
for q in (88,84,80,76,72,68,64):
    sheet.save(out,quality=q,subsampling=0)
    if os.path.getsize(out)<1000000: break
print(sheet.size,q,os.path.getsize(out))
