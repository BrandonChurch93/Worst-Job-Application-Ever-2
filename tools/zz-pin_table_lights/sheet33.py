# The steelLit sheet for the look: as laid beside the light on, the near view.
from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
LA,ON='D-laid044','D-d33'
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
fr=[502,504,508,512,516,520]
BAR=26; TW,TH=480,270
W=TW*len(fr); y3=(BAR+TH)*2; H=y3+BAR+540+BAR*2
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,x,y,label):
    dr.rectangle((x,y,x+img.width-1,y+BAR-1),fill=(0,0,0)); dr.text((x+6,y+3),label,font=font,fill=(255,255,255)); sheet.paste(img,(x,y+BAR))
for i,n in enumerate(fr):
    tile(im(LA,n).resize((TW,TH),Image.LANCZOS),i*TW,0,f'{n} as laid, half size')
    tile(im(ON,n).resize((TW,TH),Image.LANCZOS),i*TW,BAR+TH,f'{n} steelLit on, half size')
tile(im(LA,512),0,y3,'512 as laid, one to one')
tile(im(ON,512),960,y3,'512 steelLit on, one to one')
cuts={504:(410,175),512:(440,172),516:(425,75)}
S=244  # a cut of 108 by 108 pixels, 2.25 times: 243, drawn at 244 wide
for j,(n,(cx,cy)) in enumerate(cuts.items()):
    x0=cx-54; y0=max(0,cy-54)
    for k,(d,name) in enumerate(((LA,'as laid'),(ON,'on'))):
        c=im(d,n).crop((x0,y0,x0+108,y0+108)).resize((243,243),Image.LANCZOS)
        tile(c,1920+24+j*(243+60),y3+k*(BAR+243+2),f'{n} {name}, 2.25 times')
dr.text((6,H-BAR*2+3),'steelLit, scratch, for the LOOK only: one cool light over the steel ball, up in the near view from 502 to lampsOut (522), back on 510 and 511 (steelHit).  Drawn on the take as laid this morning: a new lay voids its proof.',font=font,fill=(255,230,120))
dr.text((6,H-BAR+3),'Known: the rail over the ball catches the light on 502 and on 516 to 519 (see 516).  The warm glint at the ball\'s right is the mirror of his fire\'s own lamp, there as laid.',font=font,fill=(255,230,120))
for q in (88,84,80,76,72):
    sheet.save('/tmp/steelLit-sheet2.jpg',quality=q,subsampling=0)
    import os
    if os.path.getsize('/tmp/steelLit-sheet2.jpg')<950000: break
print(sheet.size,q,os.path.getsize('/tmp/steelLit-sheet2.jpg'))
