import sys
from PIL import Image
# zoom.py out dir name:cx,cy,r ... : crops of r round (cx,cy) blown up to 300 pixels each, two rows of dirs possible with dir1+dir2
out=sys.argv[1]; dirs=sys.argv[2].split('+'); items=sys.argv[3:]
W=Image.new('RGB',(300*len(items),300*len(dirs)))
for j,d in enumerate(dirs):
    for i,it in enumerate(items):
        f,c=it.split(':'); x,y,r=map(int,c.split(','))
        im=Image.open(f'{d}/f00{f}.png').convert('RGB').crop((x-r,y-r,x+r,y+r)).resize((300,300),Image.LANCZOS)
        W.paste(im,(i*300,j*300))
W.save(out)
