from PIL import Image, ImageDraw, ImageFont
import numpy as np, sys, os
from scipy import ndimage
frames=[int(v) for v in sys.argv[1].split(',')]; out=sys.argv[2]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def face(a):
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    m=(r>170)&(r-b>110)&(g>60)&(g<170)
    lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1)); return lab==(int(np.argmax(sizes))+1)
W,H=420,200; tw,th=W//2,H//2; n=len(frames)
sheet=Image.new('RGB',(tw*n,(th+30)*2+18),(16,16,16)); d=ImageDraw.Draw(sheet)
d.text((4,3),'Submit face, join 6dc2ae1f, draft setting, half size. Top row: as pushed 9fca6dd3. Bottom row: new (local, not committed). Under each tile: film frame, median of the face.',font=font,fill=(235,235,235))
for i,f in enumerate(frames):
    for r,t in enumerate(['fp','fn']):
        p=f'K/{t}-f{f}.png'
        if not os.path.exists(p): p=f'K/fp-f{f}.png'; same=True
        else: same=False
        im=Image.open(p).convert('RGB'); a=np.asarray(im).astype(int); m=face(a); ys,xs=np.where(m)
        cx,cy=(xs.min()+xs.max())//2,(ys.min()+ys.max())//2
        x0=max(0,min(1920-W,cx-W//2)); y0=max(0,min(1080-H,cy-H//2))
        tile=im.crop((x0,y0,x0+W,y0+H)).resize((tw,th),Image.LANCZOS)
        y=18+r*(th+30); sheet.paste(tile,(i*tw,y))
        med=np.median(a[m],0).astype(int)
        d.text((i*tw+4,y+th+2),f'{f} {"pushed" if r==0 else ("new = pushed (code)" if same else "new")}',font=font,fill=(235,235,235))
        d.text((i*tw+4,y+th+15),'(%d, %d, %d)'%tuple(med),font=font,fill=(235,235,235))
sheet.save(out); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
