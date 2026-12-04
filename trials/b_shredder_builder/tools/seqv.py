import sys
from PIL import Image, ImageDraw
k=sys.argv[1]; out=sys.argv[2]; fr=list(map(int,sys.argv[3:]))
box=(520,60,1240,600); tw,th=480,360
cols=4; rows=(len(fr)+cols-1)//cols
W=Image.new('RGB',(cols*tw,rows*th))
d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    a=Image.open('keep/%s/frame-00%d-hd-draft.png'%(k,f)).crop(box).resize((tw,th))
    x,y=(i%cols)*tw,(i//cols)*th
    W.paste(a,(x,y)); d.text((x+4,y+4),str(f),fill=(255,220,0))
    for gy in (90,180,270): d.line((x,y+gy,x+12,y+gy),fill=(255,0,0))
W.save(out)
