from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet76 import font
def letters(out, f, pa, pb, la, lb, head):
    c=(1020,110,1620,290); z=(1130,170,1510,226)
    a=Image.open(pa).convert('RGB'); b=Image.open(pb).convert('RGB')
    w,h=c[2]-c[0],c[3]-c[1]; zw,zh=(z[2]-z[0])*3//2,(z[3]-z[1])*3//2
    S=Image.new('RGB',(w*2,34+h+zh+4),(16,16,18)); D=ImageDraw.Draw(S)
    for i,t in enumerate(head): D.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
    S.paste(a.crop(c),(0,34)); S.paste(b.crop(c),(w,34))
    S.paste(a.crop(z).resize((zw,zh),Image.LANCZOS),(15,38+h)); S.paste(b.crop(z).resize((zw,zh),Image.LANCZOS),(w+15,38+h))
    for x,t in ((0,la),(w,lb)):
        D.rectangle((x,34,x+len(t)*7+10,50),fill=(0,0,0)); D.text((x+4,36),t,font=font(11),fill=(255,220,150))
    S.save(out,optimize=True); print(out,S.size)
if __name__=='__main__':
    letters('/tmp/c8s-arena-letters-early.png',10156,'/tmp/s197-10156-Mb.png','/tmp/s197-10156-Mh.png','10156 BEFORE: old wisps on (my tree, new smoke hidden)','10156 AFTER: old wisps faded, new smoke on',
      ['EARLY PAIR, FRAME 10156, the letters Click to submit, real size over one and a half times. Tree /tmp/c8s-j15 = join cb4be3a6 + arena uncommitted. Day.',
       'Not yet against the clean join (its frames are being drawn). MEASURED in the letters box (1139,179)-(1502,217): 5338 of 13794 px differ, largest 14 levels.'])
