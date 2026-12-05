# The dark sheet: the blackout from the frame before click2, in three looks, on a stand-in copy of the eleventh lay through the base lens.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
def lum(i): a=np.asarray(i).astype(float); return (0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]).mean()
WAVE={538:'DK',539:'DKp',540:'DK',541:'DKp',542:'DK',543:'DKp',544:'DK',546:'DK'}
BAR=24; TW,TH=480,270; W=TW*4
rows=7; NOTE=6; H=rows*(BAR+TH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,c,r,label):
    x,y=c*TW,r*(BAR+TH); dr.rectangle((x,y,x+TW-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255)); sheet.paste(img.resize((TW,TH),Image.LANCZOS) if img.size!=(TW,TH) else img,(x,y+BAR))
name={537:'click2 less 1',538:'click2',539:'click2 + 1',540:'click2 + 2',541:'click2 + 3',542:'click3',543:'click3 + 1',544:'burstStreet',546:'burstStreet + 2'}
cut=(278,330,598,510)
c=lambda d: im(d,540).crop(cut).resize((TW,TH),Image.LANCZOS)
b=im('DK3',537)
tile(b,0,0,f'A1 {name[537]}: ALL THREE LOOKS, mean {lum(b):.0f}')
tile(c('DK'),1,0,'A2 click2 + 2, pass 12: cut 1.5 times')
tile(c('DKo'),2,0,'A3 click2 + 2, darkAtOnce: cut 1.5 times')
tile(c('DK3'),3,0,'A4 click2 + 2, all three: cut 1.5 times')
for r,n in enumerate((538,539,540,541),1):
    L='BCDE'[r-1]
    for k,(d,word) in enumerate(((WAVE[n],'pass 12'),('DKo','darkAtOnce'),('DK3','all three'))):
        i=im(d,n); tile(i,k,r,f'{L}{k+1} {name[n]}: {word}, mean {lum(i):.0f}')
tile(Image.new('RGB',(TW,TH),(16,16,16)),3,1,'')
for r,(n1,n2) in enumerate(((542,543),(544,546)),5):
    L='FG'[r-5]
    for k,(n,d,word) in enumerate(((n1,WAVE[n1],'pass 12'),(n1,'DK3','all three'),(n2,WAVE[n2],'pass 12'),(n2,'DK3','all three'))):
        i=im(d,n); tile(i,k,r,f'{L}{k+1} {name[n]}: {word}, mean {lum(i):.0f}')
# the words in the empty column
x=3*TW+8; y0=1*(BAR+TH)+BAR+6
for j,t in enumerate(('THE THREE LOOKS','pass 12: the wave, lamps out over','  four frames, his white light','  reaching six balls','darkAtOnce: every lamp half on','  click2, out the frame after','all three: darkAtOnce, darkHeld','  (the Street stays out until','  burstStreet, not up from click3),','  himLightSmall (his white light','  reaching two balls)','Rows B to E: three frames more','  in the columns 1 to 3 below:','  C, D, E continue in this column','  as cuts? No: columns 1 to 3 only.')[:11]):
    dr.text((x,y0+j*22),t,font=font,fill=(255,230,120))
for r,n in enumerate((539,540,541),2):
    pass
Y=rows*(BAR+TH)
notes=['LIGHT KIT, scratch trials, each OFF: kit e73b2901 (mend10) on a stand-in copy of the ELEVENTH lay (click2 and lampsOut 538, click3 542, burstStreet 544), base lens, pass 12\'s effects.',
 'Tiles are half of draft size; the cuts in row A are 1.5 times draft size. Mean = mean brightness of the whole tile, 0 to 255, MEASURED on the draft frame.',
 'A1 is the frame before the click; A1, row B and row C are ONE view: the drop is A1, B, C down each column. From click2 + 2 (row D) the lens has cut to the next view.',
 'darkAtOnce (column 2) differs from pass 12 on click2 to click2 + 2 only; on click2 + 3 it equals pass 12 (E1 = E2, by bytes).',
 'all three (column 3; rows F, G): the Street\'s lamps stay out through click3 and rise on burstStreet; his white light reaches two balls, not six: the floor round him stays dark.',
 'On this lay burstStreet is two frames after click3, so the held dark is two frames long here; on the new lay it is fourteen (STATED by the builder: click3 470, burstStreet 484).']
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
for q in (88,84,80,76,72,68,64):
    sheet.save('/tmp/light-kit-dark-three-looks.jpg',quality=q,subsampling=0)
    if os.path.getsize('/tmp/light-kit-dark-three-looks.jpg')<1000000: break
print(sheet.size,q,os.path.getsize('/tmp/light-kit-dark-three-looks.jpg'))
