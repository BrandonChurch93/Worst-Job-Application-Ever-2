import os
from PIL import Image, ImageDraw, ImageFont
d='/tmp/fl/p6d/rv'; fs=[(12748,(205,20)),(12805,(215,295)),(12812,(225,295))]; cw=496; gap=3; lab=26; wh=279; ch=372
W=3*cw+2*gap; H=(lab+wh)+gap+(lab+ch); assert W<=1500 and W*H<=1150000
sh=Image.new('RGB',(W,H),(20,20,20)); dr=ImageDraw.Draw(sh); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
for i,(f,(wx,wy)) in enumerate(fs):
    im=Image.open('%s/f0%05d.png'%(d,f)).convert('RGB'); x=i*(cw+gap)
    sh.paste(im.resize((cw,wh),Image.LANCZOS),(x,lab)); dr.text((x+3,3),'%d  review tier  whole  x0.52'%f,fill=(235,235,235),font=font)
    c=im.crop((wx,wy,wx+320,wy+240)); sh.paste(c.resize((cw,ch),Image.LANCZOS),(x,lab+wh+gap+lab)); dr.text((x+3,lab+wh+gap+3),'%d  review tier  cut  x1.55'%f,fill=(235,235,235),font=font)
o='/home/user/workspace/wire-sheets/p6-review-acting-3.png'; sh.save(o,optimize=True); print(o,sh.size,os.path.getsize(o))
