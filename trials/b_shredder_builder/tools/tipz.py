import sys
from PIL import Image, ImageDraw
import numpy as np, cv2
k=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); lo=int(sys.argv[4]); hi=int(sys.argv[5]); fr=list(map(int,sys.argv[6:]))
b=cv2.cvtColor(np.asarray(Image.open('keep/e4/frame-002838-hd-draft.png').convert('RGB')),cv2.COLOR_RGB2GRAY)
tpl=b[530:605,735:1075]
bw=500; bh=hi-lo; sc=0.76
tw,th=int(bw*sc),int(bh*sc)
rows=(len(fr)+cols-1)//cols
W=Image.new('RGB',(cols*tw,rows*th)); d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    im=Image.open('keep/%s/frame-00%d-hd-draft.png'%(k,f)).convert('RGB')
    a=np.asarray(im); g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g,tpl,cv2.TM_CCOEFF_NORMED); _,v,_,loc=cv2.minMaxLoc(r)
    wx,wy=loc
    # tip column: white comp top
    reg=(a.min(axis=2)>235)[max(0,wy-hi):wy-lo, 500:1300]
    ys,xs=np.nonzero(reg)
    cx=int(np.median(xs[ys<ys.min()+25]))+500 if len(xs) else 900
    cx=wx+90
    c=im.crop((cx-bw//2,wy-hi,cx+bw//2,wy-lo)).resize((tw,th),Image.LANCZOS)
    x,y=(i%cols)*tw,(i//cols)*th; W.paste(c,(x,y))
    for h in range(lo,hi,10):
        yy=y+int((hi-h)*sc); d.line((x,yy,x+(26 if h%50 else tw),yy),fill=(255,0,0))
        if h%50==0: d.text((x+2,yy+1),str(h),fill=(255,0,0))
    d.text((x+tw-60,y+th-12),'%d'%f,fill=(0,60,255))
W.save(out); print(W.size)
