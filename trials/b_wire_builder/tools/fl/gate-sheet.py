import numpy as np, os
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
F=[(10446,10068),(10789,10411),(11732,11354),(11875,11497),(12103,11725)]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
TW,TH=400,225; top=76; lab=38
sh=Image.new('RGB',(TW*2,top+len(F)*(TH+lab)),(20,20,20)); dr=ImageDraw.Draw(sh)
dr.text((6,4),"The boss's patch v2, lengths ON, inside the long fight. Scratch trees, not a join. Draft tier.",fill=(255,255,255),font=font)
dr.text((6,22),"Left: without the patch. Right: with the patch. Each row: ten frames after a blow, named by the fight's own count.",fill=(255,255,255),font=font)
dr.text((6,40),"Line 1's 7.80 s take and the 13 beats of the power-up are stand-ins, STATED.",fill=(255,255,255),font=font)
dr.text((6,58),"Red boxes: where the two differ by 24 levels or more.",fill=(255,255,255),font=font)
for r,(p,own) in enumerate(F):
    a=Image.open('bbg-d7/f%06d.png'%p).convert('RGB'); b=Image.open('bbg-on/f%06d.png'%p).convert('RGB')
    A=np.asarray(a).astype(int); B=np.asarray(b).astype(int); d=np.abs(A-B).max(axis=2)
    m=d>=24
    y=top+r*(TH+lab)
    ta=a.resize((TW,TH)); tb=b.resize((TW,TH)); sh.paste(ta,(0,y+lab)); sh.paste(tb,(TW,y+lab))
    txt='Ten frames after the blow at %d of the fight\'s own count: px that differ %d, at 8+ %d, at 24+ %d.'%(own,int((d>0).sum()),int((d>=8).sum()),int(m.sum()))
    if m.any():
        ys,xs=np.nonzero(m); k=TW/a.width
        box=(xs.min()*k-3,ys.min()*k-3,xs.max()*k+3,ys.max()*k+3)
        for ox in (0,TW): dr.rectangle((box[0]+ox,box[1]+y+lab,box[2]+ox,box[3]+y+lab),outline=(255,40,40))
        t2='Mean brightness inside the red box where they differ: without the patch %.0f, with the patch %.0f.'%(A[m].mean(),B[m].mean())
        dr.text((6,y+20),t2,fill=(255,230,120),font=font)
    dr.text((6,y+3),txt,fill=(255,230,120),font=font)
    print(txt)
sh.save('/home/user/workspace/wire-notes/sheet-boss-v2-gate.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6)
