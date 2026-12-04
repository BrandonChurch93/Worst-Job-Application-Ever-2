# sheet4.py SPEC.json: {out, head, thirds:[{src,label}], rows:[[{src,crop:[x0,y0],label}, ...]], cw, ch}: whole frames at one third, three a row, then rows of real-size pictures; one plain label over each; no mark on any picture
import sys, json
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
sp=json.load(open(sys.argv[1])); W=960; LAB=26; HEAD=28; cw=sp['cw']; ch=sp['ch']
n=len(sp['thirds']); trows=(n+2)//3
H=HEAD+trows*(LAB+180)+len(sp['rows'])*(LAB+ch)
S=Image.new('RGB',(W,H),(16,16,18)); dr=ImageDraw.Draw(S)
assert dr.textlength(sp['head'],font=F)<W-10,(dr.textlength(sp['head'],font=F),sp['head'])
dr.text((6,1),sp['head'],font=F,fill=(255,255,255))
bb=dr.textbbox((0,0),'11610',font=F); print('digits tall, pixels:',bb[3]-bb[1])
y=HEAD
for i,t in enumerate(sp['thirds']):
    x=(i%3)*320; yy=y+(i//3)*(LAB+180)
    assert dr.textlength(t['label'],font=F)<312,(dr.textlength(t['label'],font=F),t['label'])
    dr.text((x+4,yy+1),t['label'],font=F,fill=(255,230,60))
    S.paste(Image.open(t['src']).convert('RGB').resize((320,180),Image.LANCZOS),(x,yy+LAB))
y+=trows*(LAB+180)
for r in sp['rows']:
    for k,p in enumerate(r):
        im=Image.open(p['src']).convert('RGB').crop((p['crop'][0],p['crop'][1],p['crop'][0]+cw,p['crop'][1]+ch)); assert im.size==(cw,ch)
        assert dr.textlength(p['label'],font=F)<cw-8,(dr.textlength(p['label'],font=F),p['label'])
        dr.text((k*cw+4,y+1),p['label'],font=F,fill=(255,230,60)); S.paste(im,(k*cw,y+LAB))
    y+=LAB+ch
for gx in (320,640):
    dr.line((gx,HEAD,gx,HEAD+trows*(LAB+180)-1),fill=(16,16,18),width=2)
S.save(sp['out']); print(sp['out'],S.size,round(S.size[0]*S.size[1]/1e6,3),'megapixels')
assert S.size[0]*S.size[1]<=1150000 and S.size[0]<=1500
