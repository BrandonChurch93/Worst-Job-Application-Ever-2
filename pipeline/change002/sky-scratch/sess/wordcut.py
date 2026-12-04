from PIL import Image, ImageDraw, ImageFont
import numpy as np
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
box=(940,640,1345,800); z=(1040,675,1250,765)
tiles=[('K/fp-f10106.png','draft (2 samples a frame), as pushed'),('K/ff-f10106.png','FINAL (24 samples a frame), as pushed')]
w=box[2]-box[0]; h=box[3]-box[1]; zw=(z[2]-z[0])*3; zh=(z[3]-z[1])*3
W=max(w,zw)*2+10
s=Image.new('RGB',(W,20+h+18+zh),(16,16,16)); d=ImageDraw.Draw(s)
for i,(p,l) in enumerate(tiles):
    im=Image.open(p).convert('RGB'); x=i*(max(w,zw)+10)
    d.text((x+4,3),'film frame 10106, join 6dc2ae1f, real size: '+l,font=font,fill=(235,235,235))
    s.paste(im.crop(box),(x,20))
    d.text((x+4,20+h+2),'the word, three times real size (nearest pixel)',font=font,fill=(235,235,235))
    s.paste(im.crop(z).resize((zw,zh),Image.NEAREST),(x,20+h+18))
s.save('send/r44-word.png'); print(s.size, s.size[0]*s.size[1]/1e6)
a=np.asarray(Image.open(tiles[0][0]).convert('RGB')).astype(int); b=np.asarray(Image.open(tiles[1][0]).convert('RGB')).astype(int)
dd=np.abs(a-b).max(2); print('draft to final: px that differ by more than 3 in the whole picture',int((dd>3).sum()),'in the button box',int((dd[box[1]:box[3],box[0]:box[2]]>3).sum()))
