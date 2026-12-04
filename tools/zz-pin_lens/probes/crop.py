import sys
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; ns=[int(x) for x in sys.argv[3:]]
cw,ch=420,300; cols=4
rows=(len(ns)+cols-1)//cols
sheet=Image.new('RGB',(cw*cols,ch*rows))
for i,n in enumerate(ns):
    im=Image.open('%s/f%06d.png'%(d,3516+n)).convert('RGB'); W,H=im.size
    cx,cy=int(W*0.55),int(H*0.57)
    c=im.crop((cx-cw//2,cy-ch//2,cx+cw//2,cy+ch//2)); ImageDraw.Draw(c).text((4,4),'n %d'%n,fill=(255,255,0))
    sheet.paste(c,((i%cols)*cw,(i//cols)*ch))
sheet.save(out,quality=88)
