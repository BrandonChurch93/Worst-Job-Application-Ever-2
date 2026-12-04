import json,sys,os
from PIL import Image, ImageDraw, ImageFont
f1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
D=json.load(open('/tmp/all-discs.json')); D.update(json.load(open('/tmp/discs2.json')))
C=186
T=json.loads(sys.argv[1])
S=Image.new('RGB',(1500,((len(T)+7)//8)*(C+18)),(18,18,18)); d=ImageDraw.Draw(S)
for i,(dr,f,lab) in enumerate(T):
    k='%.2f'%((f-4758)/60+0.0001); x,y,r=D[str(f)][1]
    p=f'/tmp/{dr}/ab-{k}.png'
    if not os.path.exists(p): continue
    im=Image.open(p).convert('RGB')
    x0=int(min(max(x-C/2,0),1920-C)); y0=int(min(max(y-C/2,0),1080-C))
    cx=(i%8)*187+2; cy=(i//8)*(C+18)
    S.paste(im.crop((x0,y0,x0+C,y0+C)),(cx,cy)); d.text((cx+2,cy+C+2),f'{f} {lab}',font=f1,fill=(240,240,240))
S.save(sys.argv[2]); print(S.size)
