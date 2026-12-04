# p3sheet.py OUT : the three-way sheet; each frame a block of three full-size crops (pass 6, range, 1.00), placed by hand; labels 16 pixels
import sys,os
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; pal=len(sys.argv)>2 and sys.argv[2]=='pal'
D='/tmp/fl/p7x'; ways=(('p6','pass 6'),('r','range'),('one','1.00')); lab=24; g=4
B={ # film: (name, window, x, y)
 9289:('25.1',(660,6,940,310),0,0), 11061:('40.3',(345,40,545,220),852,0), 9860:('30.1',(380,388,560,488),852,204),
 10546:('36.1',(160,220,400,400),0,332), 9460:('26.3',(240,120,440,300),732,332),
 10575:('36.2',(200,290,370,440),0,540)}
X3={12564:('53.3+',(72,88,118,148),522,540), 12590:('53.4+',(72,88,118,148),948,540)}
W=1460; H=540+204+lab
assert W<=1500 and W*H<=1150000,(W,H,W*H)
sh=Image.new('RGB',(W,H),(20,20,20)); dr=ImageDraw.Draw(sh); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
for f,(nm,b,x,y) in B.items():
    w=b[2]-b[0]
    for i,(d,word) in enumerate(ways):
        im=Image.open('%s/%s/f0%05d.png'%(D,d,f)).convert('RGB').crop(b); l='%s %s'%(nm,word)
        assert dr.textlength(l,font=font)<=w-4,(l,w)
        dr.text((x+i*(w+g)+3,y+2),l,fill=(235,235,235),font=font); sh.paste(im,(x+i*(w+g),y+lab))
for f,(nm,b,x,y) in X3.items():
    w=(b[2]-b[0])*3
    for i,(d,word) in enumerate(ways):
        im=Image.open('%s/%s/f0%05d.png'%(D,d,f)).convert('RGB').crop(b); im=im.resize((w,(b[3]-b[1])*3),Image.LANCZOS); l='%s %s x3'%(nm,word)
        assert dr.textlength(l,font=font)<=w-4,(l,w,dr.textlength(l,font=font))
        dr.text((x+i*(w+g)+3,y+2),l,fill=(235,235,235),font=font); sh.paste(im,(x+i*(w+g),y+lab))
im=Image.open(D+'/p6/f012564.png').convert('RGB').crop((50,80,166,260)); dr.text((1344+3,332+2),'53.3+ pass 6',fill=(235,235,235),font=font); sh.paste(im,(1344,332+lab))
foot='Crops full size (scale 1.00) but the six marked x3 (the heave, where he is small and far). Draft tier. range = his length inside 0.88 to 1.08; 1.00 = proof only.'
assert dr.textlength(foot,font=font)<=W-6, dr.textlength(foot,font=font)
dr.text((3,H-lab+3),foot,fill=(235,235,235),font=font)
if len(sys.argv)>2 and sys.argv[2].startswith('bits'):
    from PIL import ImageOps
    sh=ImageOps.posterize(sh,int(sys.argv[2][4:]))
if pal: sh=sh.quantize(colors=256,method=Image.MEDIANCUT,dither=Image.Dither.NONE)
sh.save(out,optimize=True); print(out,sh.size,sh.size[0]*sh.size[1],os.path.getsize(out),sh.mode)
