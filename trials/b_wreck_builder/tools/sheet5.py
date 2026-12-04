# sheet5.py SPEC.json: {out, head, foot, thirds:[{src,label}], rows:[{ch, tiles:[{src,crop:[x0,y0],w,label}]}]}: whole frames at one third, three a row, then rows of real-size pictures; one plain label over each; no mark on any
import sys, json
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
FC=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf', 22)
sp=json.load(open(sys.argv[1])); W=960; LAB=26; HEAD=28
n=len(sp['thirds']); trows=(n+2)//3
H=HEAD+trows*(LAB+180)+sum(LAB+r['ch'] for r in sp['rows'])+HEAD
S=Image.new('RGB',(W,H),(16,16,18)); dr=ImageDraw.Draw(S)
for t in (sp['head'],sp['foot']): assert dr.textlength(t,font=F)<W-10,(dr.textlength(t,font=F),t)
dr.text((6,1),sp['head'],font=F,fill=(255,255,255)); dr.text((6,H-HEAD+1),sp['foot'],font=F,fill=(255,255,255))
for f in (F,FC):
    bb=dr.textbbox((0,0),'11610',font=f); print('digits tall, pixels:',bb[3]-bb[1]); bb=dr.textbbox((0,0),'x',font=f); print('small letters tall, pixels:',bb[3]-bb[1])
y=HEAD
for i,t in enumerate(sp['thirds']):
    x=(i%3)*320; yy=y+(i//3)*(LAB+180)
    assert dr.textlength(t['label'],font=F)<312,(dr.textlength(t['label'],font=F),t['label'])
    dr.text((x+4,yy+1),t['label'],font=F,fill=(255,230,60))
    S.paste(Image.open(t['src']).convert('RGB').resize((320,180),Image.LANCZOS),(x,yy+LAB))
y+=trows*(LAB+180)
for gx in (320,640): dr.line((gx,HEAD,gx,y-1),fill=(16,16,18),width=2)
for r in sp['rows']:
    x=0; ch=r['ch']
    for p in r['tiles']:
        w=p['w']; im=Image.open(p['src']).convert('RGB').crop((p['crop'][0],p['crop'][1],p['crop'][0]+w,p['crop'][1]+ch)); assert im.size==(w,ch)
        f=F if dr.textlength(p['label'],font=F)<w-8 else FC
        assert dr.textlength(p['label'],font=f)<w-6,(dr.textlength(p['label'],font=f),p['label'])
        dr.text((x+4,y+1),p['label'],font=f,fill=(255,230,60)); S.paste(im,(x,y+LAB))
        if x: dr.line((x,y,x,y+LAB+ch-1),fill=(16,16,18),width=2)
        x+=w
    assert x==W
    y+=LAB+ch
S.save(sp['out']); print(sp['out'],S.size,round(S.size[0]*S.size[1]/1e6,3),'megapixels')
assert S.size[0]*S.size[1]<=1150000 and S.size[0]<=1500
