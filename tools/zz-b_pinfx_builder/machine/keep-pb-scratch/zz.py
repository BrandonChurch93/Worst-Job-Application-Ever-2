import sys
from PIL import Image
# zz.py out dirs(+) f:cx,cy,r ... in 720-wide coords of a 960 frame
out=sys.argv[1]; dirs=sys.argv[2].split('+'); items=sys.argv[3:]
W=Image.new('RGB',(400*len(items),400*len(dirs)))
for j,d in enumerate(dirs):
    for i,it in enumerate(items):
        f,c=it.split(':'); x,y,r=[int(float(v)*960/720) for v in c.split(',')]
        W.paste(Image.open(f'{d}/f00{f}.png').convert('RGB').crop((x-r,y-r,x+r,y+r)).resize((400,400),Image.LANCZOS),(i*400,j*400))
W.save(out)
