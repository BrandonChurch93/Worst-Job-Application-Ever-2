# sheet3.py SPEC.json: {out, head, w, h, tiles:[[{src,crop:[x0,y0],label},{...}], ...]}: two real-size pictures a tile, one plain label over each, no mark on any picture
import sys, json
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 23)
sp=json.load(open(sys.argv[1])); w=sp['w']; h=sp['h']; LAB=30; HEAD=34; W=2*w
H=HEAD+len(sp['tiles'])*(LAB+h)
S=Image.new('RGB',(W,H),(16,16,18)); dr=ImageDraw.Draw(S)
assert dr.textlength(sp['head'],font=F)<W-10,(dr.textlength(sp['head'],font=F),sp['head'])
dr.text((6,4),sp['head'],font=F,fill=(255,255,255))
bb=dr.textbbox((0,0),'played 11610',font=F); print('label letters tall, pixels:',bb[3]-bb[1])
y=HEAD
for t in sp['tiles']:
    for k,p in enumerate(t):
        im=Image.open(p['src']).convert('RGB').crop((p['crop'][0],p['crop'][1],p['crop'][0]+w,p['crop'][1]+h))
        assert im.size==(w,h)
        assert dr.textlength(p['label'],font=F)<w-8,(dr.textlength(p['label'],font=F),p['label'])
        dr.text((k*w+5,y+2),p['label'],font=F,fill=(255,230,60))
        S.paste(im,(k*w,y+LAB))
    dr.line((w,y+LAB,w,y+LAB+h-1),fill=(16,16,18),width=2)
    y+=LAB+h
S.save(sp['out']); print(sp['out'],S.size,round(S.size[0]*S.size[1]/1e6,3),'megapixels')
assert S.size[0]*S.size[1]<=1150000 and S.size[0]<=1500
