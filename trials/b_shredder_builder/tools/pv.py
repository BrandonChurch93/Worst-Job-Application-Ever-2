import sys
from PIL import Image, ImageDraw
a,b,s=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
fr=list(range(a,b,s))[:16]; tw,th=480,270
W=Image.new('RGB',(4*tw,4*th)); d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    im=Image.open('/home/user/workspace/wjae/out/work/seq/frame-%06d-hd-draft.png'%f).resize((tw,th),Image.LANCZOS)
    x,y=(i%4)*tw,(i//4)*th; W.paste(im,(x,y)); d.rectangle((x,y,x+40,y+14),fill=(0,0,0)); d.text((x+4,y+2),str(f),fill=(255,220,120))
W.save(sys.argv[4])
