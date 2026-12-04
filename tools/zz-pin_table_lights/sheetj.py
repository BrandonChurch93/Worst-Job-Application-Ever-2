# The joint sheet for the look: the parts kit's dark body alone, and with the light kit's cap, on four moments of the steel ball's run.
from PIL import Image, ImageDraw, ImageFont
import os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
OFF,ON='J-OFF','J-ON'
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
fr=[(504,'steelHit less 6'),(512,'steelHit plus 2'),(516,'steelHit plus 6'),(520,'steelHit plus 10')]
BAR=26; TW,TH=720,405; CW,CH,K=120,160,3
W=TW*len(fr); y3=(BAR+TH)*2; H=y3+BAR+CH*K+BAR*3
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,x,y,label):
    dr.rectangle((x,y,x+img.width-1,y+BAR-1),fill=(0,0,0)); dr.text((x+6,y+3),label,font=font,fill=(255,255,255)); sheet.paste(img,(x,y+BAR))
cuts={504:(413,105),512:(443,98),516:(410,15),520:(393,0)}
for i,(n,name) in enumerate(fr):
    tile(im(OFF,n).resize((TW,TH),Image.LANCZOS),i*TW,0,f'{name}: dark body ALONE, 3/4 of draft size')
    tile(im(ON,n).resize((TW,TH),Image.LANCZOS),i*TW,BAR+TH,f'{name}: dark body WITH the cap, 3/4 of draft size')
    cx,y0=cuts[n]; x0=cx-CW//2
    for k,(d,word) in enumerate(((OFF,'ALONE'),(ON,'WITH CAP'))):
        c=im(d,n).crop((x0,y0,x0+CW,y0+CH)).resize((CW*K,CH*K),Image.NEAREST)
        tile(c,i*TW+k*CW*K,y3,f'{name.replace("steelHit ","")}: {word}, cut 3 times')
Y=H-BAR*3
dr.text((6,Y+3),'JOINT SHEET, scratch, for the LOOK only: the parts kit\'s dark steel body (on-copy 9c89cae9) alone, and with the light kit\'s cap (scratch d33, steelLit on).  Drawn on the OLD take 4291d163: it proves no lay; a new lay voids it.',font=font,fill=(255,230,120))
dr.text((6,Y+BAR+3),'MEASURED: on this body the cap rises 13 levels at most at the crown (the body\'s own highlight peaks near 200); on steelHit plus 6 the cap\'s light still lights the rail over the ball white (rise 232).',font=font,fill=(255,230,120))
dr.text((6,Y+BAR*2+3),'The one highlight seen in both rows is the body\'s own.  The light kit\'s pick, and the director\'s: with this body steelLit is cut (the top row is then the film).',font=font,fill=(255,230,120))
for q in (90,86,82,78,74,70):
    sheet.save('/tmp/joint-sheet.jpg',quality=q,subsampling=0)
    if os.path.getsize('/tmp/joint-sheet.jpg')<1500000: break
print(sheet.size,q,os.path.getsize('/tmp/joint-sheet.jpg'))
