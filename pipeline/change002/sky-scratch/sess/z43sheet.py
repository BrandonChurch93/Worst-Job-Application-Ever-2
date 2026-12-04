import numpy as np
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
def L(n): return Image.open(f'K/{n}.png').convert('RGB')
W=1344; tw,th=448,252; ch=384
S=Image.new('RGB',(W,34+22+th+26+22+ch+6),(18,18,18)); d=ImageDraw.Draw(S)
d.text((8,8),'z29  sky helper  preview 960x540, draft.  Row 1: frame 7640, order fault (before / after).  Row 2: frame 9562, leg 0 out of / in the edge band, crop x 250..410 y 60..300 at 1.6x',font=fs,fill=(230,230,230))
y=34
for i,(n,t) in enumerate([('ze1-f7640','7640 drawn ascending, e480c44f'),('ze5-f7640','BEFORE: 7640 after 9900, e480c44f: 13,072 px'),('zg6-f7640','AFTER: 7640 after 9900, scratch fix: 0 px')]):
    d.text((i*tw+6,y+3),t,font=fs,fill=(255,220,120)); S.paste(L(n).resize((tw,th),Image.LANCZOS),(i*tw,y+22))
y+=22+th+26
box=(250,60,410,300)
A=L('zc0-f9562'); B=L('zo0-f9562')
m=np.abs(np.asarray(A).astype(int)-np.asarray(B).astype(int)).max(axis=2)
D=Image.fromarray(np.clip(m*4,0,255).astype('uint8')).convert('RGB')
A3=L('zc2-f9564'); B3=L('zo2-f9564')
tiles=[(A,'BEFORE 9562: d624aa47, legs out'),(B,'AFTER 9562: leg 0 in the band'),(D,'9562 difference x4: 4,142 px'),(A3,'BEFORE 9564: legs out'),(B3,'AFTER 9564: leg 0 in: 5,547 px')]
cw=256; gap=(W-5*cw)//6
for i,(im,t) in enumerate(tiles):
    x=gap+i*(cw+gap)
    d.text((x,y-20),t,font=fs,fill=(255,220,120)); S.paste(im.crop(box).resize((cw,ch),Image.LANCZOS),(x,y))
S.save('z29-order7640-leg0.png'); print(S.size, S.size[0]*S.size[1])
