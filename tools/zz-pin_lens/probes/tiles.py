import sys
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); w=int(sys.argv[4]); ns=[int(x) for x in sys.argv[5:]]
h=w*9//16; rows=(len(ns)+cols-1)//cols
s=Image.new('RGB',(cols*w,rows*h),(0,0,0)); dr=ImageDraw.Draw(s)
for i,n in enumerate(ns):
    try: im=Image.open('%s/f%06d.png'%(d,3516+n)).convert('RGB').resize((w,h))
    except Exception as e: continue
    s.paste(im,((i%cols)*w,(i//cols)*h)); dr.text(((i%cols)*w+4,(i//cols)*h+3),'n %d'%n,fill=(255,255,0))
s.save(out,quality=82)
