import sys
from PIL import Image, ImageDraw
import sheetH as h
k=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); box=tuple(map(int,sys.argv[4:8])); w=int(sys.argv[8]); fr=list(map(int,sys.argv[9:]))
bw,bh=box[2]-box[0],box[3]-box[1]; hh=int(bh*w/bw)
rows=(len(fr)+cols-1)//cols
o=Image.new('RGB',(cols*w,rows*hh),(0,0,0)); d=ImageDraw.Draw(o)
for i,f in enumerate(fr):
    im=Image.open('keep/%s/frame-%06d-hd-draft.png'%(k,f)).convert('RGB').crop(box).resize((w,hh),Image.LANCZOS)
    x,y=(i%cols)*w,(i//cols)*hh; o.paste(im,(x,y)); h.tag(d,x,y,str(f))
o.save(out); print(o.size)
