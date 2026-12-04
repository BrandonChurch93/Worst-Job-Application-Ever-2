import sys
from PIL import Image, ImageDraw
import top
k=sys.argv[1]; out=sys.argv[2]; fr=list(map(int,sys.argv[3:]))
tw,th=300,270
cols=min(len(fr),6); rows=(len(fr)+cols-1)//cols
W=Image.new('RGB',(cols*tw,rows*th)); d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    p='keep/%s/frame-00%d-hd-draft.png'%(k,f)
    r=top.m(p); ref=r[0]
    a=Image.open(p).crop((500,ref-520,1100+200,ref+20)).resize((tw,th),Image.LANCZOS)
    x,y=(i%cols)*tw,(i//cols)*th; W.paste(a,(x,y))
    for h in range(0,520,50):
        yy=y+th-int((h+20)*th/540); d.line((x,yy,x+10,yy),fill=(255,0,0)); 
        if h%100==0: d.text((x+12,yy-5),str(h),fill=(255,0,0))
    d.text((x+120,y+2),'%d top %s'%(f,r[1]),fill=(0,90,255))
W.save(out)
