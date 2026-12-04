import sys
from PIL import Image, ImageDraw
k=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); fr=list(map(int,sys.argv[4:]))
box=(400,0,1520,720); tw,th=392,252
rows=(len(fr)+cols-1)//cols
W=Image.new('RGB',(cols*tw,rows*th))
d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    a=Image.open('keep/%s/frame-00%d-hd-draft.png'%(k,f)).crop(box).resize((tw,th),Image.LANCZOS)
    x,y=(i%cols)*tw,(i//cols)*th
    W.paste(a,(x,y)); d.text((x+4,y+4),str(f),fill=(255,220,0))
W.save(out)
