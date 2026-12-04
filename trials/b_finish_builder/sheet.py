import sys, glob
from PIL import Image, ImageDraw, ImageFont
def font(n=15):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf']:
        try: return ImageFont.truetype(f,n)
        except Exception: pass
    return ImageFont.load_default()
def sheet(out, label, tiles, per, tw, th, marks=None, gap=2):
    rows=(len(tiles)+per-1)//per
    W=per*tw+(per-1)*gap; H=24+rows*th+(rows-1)*gap
    sh=Image.new('RGB',(W,H),(11,11,12)); d=ImageDraw.Draw(sh)
    d.text((6,3),label,fill=(240,240,240),font=font(15))
    for i,t in enumerate(tiles):
        t=t.resize((tw,th)); x=(i%per)*(tw+gap); y=24+(i//per)*(th+gap)
        sh.paste(t,(x,y))
        if marks and marks[i]:
            d.rectangle((x,y,x+7*len(marks[i])+6,y+15),fill=(11,11,12)); d.text((x+3,y+1),marks[i],fill=(255,255,255),font=font(11))
    assert W*H<1150000,(W,H)
    sh.save(out); print(out,W,H)
