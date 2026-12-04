import os,numpy as np
from PIL import Image, ImageDraw, ImageFont
d='/tmp/fl/p6d/rv'; fs=[8829,8837,8847,8869,8875]; cw=294; gap=6; lab=26; win=(110,150,450,420); wh=165; ch=233
W=5*cw+4*gap; H=(lab+wh)+gap+(lab+ch); assert W<=1500 and W*H<=1150000
sh=Image.new('RGB',(W,H),(20,20,20)); dr=ImageDraw.Draw(sh); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
for i,f in enumerate(fs):
    im=Image.open('%s/f0%05d.png'%(d,f)).convert('RGB'); x=i*(cw+gap)
    sh.paste(im.resize((cw,wh),Image.LANCZOS),(x,lab)); dr.text((x+3,3),'%d  whole  x0.31'%f,fill=(235,235,235),font=font)
    c=im.crop(win); sh.paste(c.resize((cw,ch),Image.LANCZOS),(x,lab+wh+gap+lab)); dr.text((x+3,lab+wh+gap+3),'%d  window  x0.86'%f,fill=(235,235,235),font=font)
    a=np.asarray(c).astype(int); mn=a.min(2); mx=a.max(2); m=(mn>=205)&(mx-mn<=22); ys,xs=np.nonzero(m)
    print(f,'white pixels in the window',int(m.sum()),'box left',win[0]+int(xs.min()),'top',win[1]+int(ys.min()),'right',win[0]+int(xs.max()),'bottom',win[1]+int(ys.max()))
o='/home/user/workspace/wire-sheets/p6-review-8837-8869.png'; sh.save(o,optimize=True); print(o,sh.size,os.path.getsize(o))
