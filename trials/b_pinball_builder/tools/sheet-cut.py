import sys, json
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,14); f2=ImageFont.truetype(F,13)
spec=json.load(open(sys.argv[1]))
TW,TH=500,281
head=spec['head']; HEAD=6+17*len(head)
cut=spec['cut']; CH=cut['h']
S=Image.new('RGB',(1500,HEAD+2*TH+CH),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(head): d.text((4,3+i*17),l,font=f2,fill=(235,235,235))
def tag(x,y,t,col=(255,235,60)):
    w=d.textlength(t,font=f1); d.rectangle((x,y,x+w+8,y+19),fill=(0,0,0)); d.text((x+4,y+1),t,font=f1,fill=col)
for r,(dr,lab,col) in enumerate([(spec['stands'],'AS IT STANDS',(255,150,120)),(spec['mended'],'MENDED',(140,255,160))]):
    for i,f in enumerate(spec['frames']):
        k='%.2f'%((f-4758)/60+0.0001); im=Image.open(f'{dr}/ab-{k}.png').convert('RGB')
        S.paste(im.resize((TW,TH),Image.LANCZOS),(i*TW,HEAD+r*TH))
        tag(i*TW+3,HEAD+r*TH+3,f'{f} {lab}, whole frame, FINAL',col)
        if f==cut['frame']:
            x0,y0=cut['at']; s=TW/1920
            d.rectangle((i*TW+x0*s,HEAD+r*TH+y0*s,i*TW+(x0+750)*s,HEAD+r*TH+(y0+CH)*s),outline=col)
y=HEAD+2*TH
for i,(dr,lab,col) in enumerate([(spec['stands'],'AS IT STANDS',(255,150,120)),(spec['mended'],'MENDED',(140,255,160))]):
    f=cut['frame']; k='%.2f'%((f-4758)/60+0.0001); im=Image.open(f'{dr}/ab-{k}.png').convert('RGB')
    x0,y0=cut['at']; S.paste(im.crop((x0,y0,x0+750,y0+CH)),(i*750,y))
    tag(i*750+3,y+3,f'{f} {lab}, real size, the boxed place',col)
S.save(sys.argv[2]); print(S.size, S.size[0]*S.size[1])
