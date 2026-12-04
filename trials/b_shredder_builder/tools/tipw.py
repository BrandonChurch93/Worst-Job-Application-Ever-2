import sys
from PIL import Image, ImageDraw
import numpy as np, cv2
k=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); fr=list(map(int,sys.argv[4:]))
b=cv2.cvtColor(np.asarray(Image.open('keep/e4/frame-002838-hd-draft.png').convert('RGB')),cv2.COLOR_RGB2GRAY)
tpl=b[530:605,735:1075]
sc=0.5; bw,bh=760,520
tw,th=int(bw*sc),int(bh*sc)
rows=(len(fr)+cols-1)//cols
W=Image.new('RGB',(cols*tw,rows*th)); d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    im=Image.open('keep/%s/frame-00%d-hd-draft.png'%(k,f)).convert('RGB')
    g=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g,tpl,cv2.TM_CCOEFF_NORMED); _,v,_,loc=cv2.minMaxLoc(r)
    wx,wy=loc
    a=im.crop((wx-235,wy-bh+20,wx-235+bw,wy+20)).resize((tw,th),Image.LANCZOS)
    x,y=(i%cols)*tw,(i//cols)*th; W.paste(a,(x,y))
    for h in range(250,500,25):
        yy=y+th-int((h+20)*sc); d.line((x,yy,x+(tw if h%50==0 else 12),yy),fill=(255,0,0) if h%50 else (255,120,120))
        if h%50==0: d.text((x+2,yy-10),str(h),fill=(255,0,0))
    d.text((x+150,y+th-12),'%d m%.2f'%(f,v),fill=(0,60,255))
W.save(out); print(W.size)
