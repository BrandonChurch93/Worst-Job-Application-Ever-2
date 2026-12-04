import sys
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
def sheet(out, head, cuts, ch):
    W=1440; H=len(head)*26+14+ch+34
    S=Image.new('RGB',(W,H),(18,18,18)); D=ImageDraw.Draw(S)
    for i,l in enumerate(head):
        assert D.textlength(l,font=F)<W-12,(out,i,D.textlength(l,font=F))
        D.text((8,6+i*26),l,font=F,fill=(235,235,235))
    y0=len(head)*26+14; x=0
    for (f,name,box,size) in cuts:
        im=Image.open(f).convert('RGB').crop(box)
        if im.size!=size: im=im.resize(size,Image.LANCZOS)
        S.paste(im,(x,y0)); D.text((x+6,y0+ch+2),name,font=F,fill=(255,220,120)); x+=size[0]
    S.save(out); print(out,S.size,S.size[0]*S.size[1])
