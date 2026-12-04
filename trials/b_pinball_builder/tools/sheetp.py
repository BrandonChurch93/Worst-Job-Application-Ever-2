import json,sys
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,12); f2=ImageFont.truetype(F,13)
spec=json.load(open(sys.argv[1])); W=spec['w']; head=spec['head']; HEAD=6+17*len(head)
H=HEAD+max(y+int(round((b[3]-b[1])*s))+17 for p,b,s,x,y,l in spec['tiles'])
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(head):
    assert d.textlength(l,font=f2)<=W-8,('head too long',i,d.textlength(l,font=f2)); d.text((4,3+i*17),l,font=f2,fill=(235,235,235))
for i,(p,b,s,x,y,l) in enumerate(spec['tiles']):
    im=Image.open(p).convert('RGB').crop(tuple(b))
    if s!=1: im=im.resize((int(round(im.size[0]*s)),int(round(im.size[1]*s))),Image.LANCZOS)
    assert im.size[0]>=180,('tile under 180',i,im.size); assert x+im.size[0]<=W,('tile over the edge',i)
    S.paste(im,(x,HEAD+y)); assert d.textlength(l,font=f1)<=im.size[0]-2,('label too long',i,d.textlength(l,font=f1),im.size[0])
    d.text((x+2,HEAD+y+im.size[1]+1),l,font=f1,fill=(255,235,60))
assert W<=1500 and W*H<=1150000,(W,H,W*H)
S.save(sys.argv[2]); print(S.size,W*H)
