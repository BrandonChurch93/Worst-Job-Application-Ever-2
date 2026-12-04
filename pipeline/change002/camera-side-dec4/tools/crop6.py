import sys
from PIL import Image, ImageDraw
d0=sys.argv[1]; out=sys.argv[2]; box=tuple(int(v) for v in sys.argv[3].split(',')); fs=sys.argv[4:]
w=box[2]-box[0]; h=box[3]-box[1]; cols=1200//w; rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*(h+16)),(20,20,20)); d=ImageDraw.Draw(S)
for i,n in enumerate(fs):
    im=Image.open('%s/f%06d.png'%(d0,int(n))).convert('RGB').crop(box)
    x=(i%cols)*w; y=(i//cols)*(h+16); S.paste(im,(x,y+16)); d.text((x+3,y+2),n,fill=(255,255,255))
S.save(out); print(S.size, S.size[0]*S.size[1]/1e6)
