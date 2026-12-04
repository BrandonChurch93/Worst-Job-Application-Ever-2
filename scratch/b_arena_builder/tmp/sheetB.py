# usage: sheetB.py n1 n2 n3 n4 n5 n6 r1 r2 [x0 y0] : sheet B, six whole frames 480 by 270 and two crops at real size (480 by 200 each, draft px one to one)
import sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
S='/tmp/slice-12226/frames/f-%05d.png'; a=[int(x) for x in sys.argv[1:]]; six=a[:6]; two=a[6:8]; cx,cy=(a[8],a[9]) if len(a)>9 else (420,250)
tw,th,lab=480,270,16; cw,ch=480,200
im=Image.new('RGB',(3*tw,2*(th+lab)+ch+lab),(17,17,17)); d=ImageDraw.Draw(im)
for i,n in enumerate(six):
    x=(i%3)*tw; y=(i//3)*(th+lab); im.paste(Image.open(S%n).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+lab)); d.text((x+4,y+1),'played %d, whole frame, draft'%n,font=F,fill=(255,255,255))
y=2*(th+lab)
for i,n in enumerate(two):
    x=i*cw+ (3*tw-2*cw)//2; im.paste(Image.open(S%n).convert('RGB').crop((cx,cy,cx+cw,cy+ch)),(x,y+lab)); d.text((x+4,y+1),'played %d, real size (draft px one to one), x %d to %d, y %d to %d'%(n,cx,cx+cw,cy,cy+ch),font=F,fill=(255,255,255))
im.save('/tmp/sheetB-thursday-session-landing-and-press.png'); print(im.size, im.size[0]*im.size[1]/1e6,'MP',six,two)
