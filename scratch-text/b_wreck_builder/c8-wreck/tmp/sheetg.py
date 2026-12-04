# sheetg.py SPEC.json: a sheet of full-width tiles stacked. spec: {out, heads:[...], tiles:[{src, crop:[x0,y0,x1,y1], l1, l2, zoom(optional, nearest)}]}
import sys, json
from PIL import Image, ImageDraw, ImageFont
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
sp=json.load(open(sys.argv[1])); W=960; LAB=24
heads=sp['heads']; top=3+11*len(heads)
ims=[]
for t in sp['tiles']:
    im=Image.open(t['src']).convert('RGB')
    if t.get('crop'): im=im.crop(tuple(t['crop']))
    z=t.get('zoom',1)
    if z!=1: im=im.resize((int(im.size[0]*z),int(im.size[1]*z)),Image.NEAREST)
    assert 480<im.size[0]<=W,im.size
    ims.append(im)
H=top+sum(im.size[1]+LAB for im in ims)
S=Image.new('RGB',(W,H),(18,18,20)); dr=ImageDraw.Draw(S)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<W-8,(dr.textlength(h,font=F(9)),h)
    dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
y=top
for im,t in zip(ims,sp['tiles']):
    for k,lab in enumerate((t['l1'],t.get('l2',''))):
        assert dr.textlength(lab,font=F(9))<W-8,(dr.textlength(lab,font=F(9)),lab)
        dr.text((5,y+1+11*k),lab,font=F(9),fill=(255,255,0))
    S.paste(im,(0,y+LAB))
    for b in t.get('boxes',[]): dr.rectangle((b[0],y+LAB+b[1],b[2],y+LAB+b[3]),outline=tuple(b[4:7]) if len(b)>4 else (0,255,255))
    y+=im.size[1]+LAB
S.save(sp['out']); print(sp['out'],S.size,round(S.size[0]*S.size[1]/1e6,3),'MP')
assert S.size[0]*S.size[1]<=1150000 and S.size[0]<=1500
