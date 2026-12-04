# sheet674.py SPEC.json: {out, heads:[..], thirds:[{src,label}], per:3, crops:[{src,crop:[x0,y0,x1,y1],l1,l2,boxes}]} ; 960 wide, <= 1.15 MP
import sys, json
from PIL import Image, ImageDraw, ImageFont
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
sp=json.load(open(sys.argv[1])); W=960
heads=sp['heads']; top=3+11*len(heads); per=sp.get('per',3); tw=W//per; th=tw*540//960
rows=(len(sp['thirds'])+per-1)//per; LAB=13; CL=24
H=top+rows*(th+LAB)+sum((c['crop'][3]-c['crop'][1])+CL for c in sp['crops'])
S=Image.new('RGB',(W,H),(18,18,20)); dr=ImageDraw.Draw(S)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<W-8,(dr.textlength(h,font=F(9)),h)
    dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
y=top
for i,t in enumerate(sp['thirds']):
    im=Image.open(t['src']).convert('RGB').resize((tw,th),Image.LANCZOS)
    x=(i%per)*tw; yy=y+(i//per)*(th+LAB)
    S.paste(im,(x,yy))
    assert dr.textlength(t['label'],font=F(9))<tw-4,t['label']
    dr.text((x+3,yy+th+1),t['label'],font=F(9),fill=(255,255,0))
y+=rows*(th+LAB)
for c in sp['crops']:
    im=Image.open(c['src']).convert('RGB').crop(tuple(c['crop']))
    assert im.size[0]>480
    for k,lab in enumerate((c['l1'],c.get('l2',''))):
        assert dr.textlength(lab,font=F(9))<W-8,(dr.textlength(lab,font=F(9)),lab)
        dr.text((5,y+1+11*k),lab,font=F(9),fill=(255,255,0))
    S.paste(im,(0,y+CL))
    for b in c.get('boxes',[]): dr.rectangle((b[0],y+CL+b[1],b[2],y+CL+b[3]),outline=(0,255,255))
    y+=im.size[1]+CL
S.save(sp['out']); print(sp['out'],S.size,round(S.size[0]*S.size[1]/1e6,3),'MP')
assert S.size[0]*S.size[1]<=1150000 and S.size[0]<=1500
