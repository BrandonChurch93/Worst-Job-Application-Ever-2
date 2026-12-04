import sys
from PIL import Image, ImageDraw
import numpy as np, cv2
k=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); lo=int(sys.argv[4]); hi=int(sys.argv[5]); x0=int(sys.argv[6]); x1=int(sys.argv[7]); fr=list(map(int,sys.argv[8:]))
b=cv2.cvtColor(np.asarray(Image.open('keep/e4/frame-002838-hd-draft.png').convert('RGB')),cv2.COLOR_RGB2GRAY)
tpl=b[530:605,735:1075]
bw=x1-x0; bh=hi-lo
rows=(len(fr)+cols-1)//cols
W=Image.new('RGB',(cols*bw,rows*bh)); d=ImageDraw.Draw(W)
for i,f in enumerate(fr):
    im=Image.open('keep/%s/frame-00%d-hd-draft.png'%(k,f)).convert('RGB')
    g=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g,tpl,cv2.TM_CCOEFF_NORMED); _,v,_,loc=cv2.minMaxLoc(r)
    wx,wy=loc
    c=im.crop((wx+x0,wy-hi,wx+x1,wy-lo))
    x,y=(i%cols)*bw,(i//cols)*bh; W.paste(c,(x,y))
    for h in range(lo-lo%10+10,hi,10):
        yy=y+(hi-h); d.line((x,yy,x+(14 if h%50 else bw),yy),fill=(255,0,0))
        if h%50==0: d.text((x+2,yy+1),str(h),fill=(255,0,0))
    d.text((x+bw-90,y+bh-12),'%d m%.2f'%(f,v),fill=(0,60,255))
W.save(out); print(W.size)
