import json,sys
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,12); f2=ImageFont.truetype(F,11); fh=ImageFont.truetype(F,12)
D=json.load(open('/tmp/all-discs.json'))
C=186; LH=32; HEAD=22
def tile(dr,f):
    k='%.2f'%((f-4758)/60+0.0001); x,y,r=D[str(f)][1]
    im=Image.open(f'/tmp/{dr}/ab-{k}.png').convert('RGB')
    x0=int(min(max(x-C/2,0),1920-C)); y0=int(min(max(y-C/2,0),1080-C))
    return im.crop((x0,y0,x0+C,y0+C)), im, (x0,y0)
T=[('a-d',f,'draft (2 samples)') for f in range(5654,5663)]+[('a-f',f,'FINAL (24 samples)') for f in (5657,5658,5659)]+[('a-d',6662,'draft, street-low')]
S=Image.new('RGB',(1500,HEAD+2*(C+LH)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((4,4),'The arrow at the blow of 5658 (view tier-3) and the ball at 6662, AS IT IS on head feb6a5e6 (effects helper\'s head, a merge of bbf1c322). 1:1 cuts of the 1920 px frame. Film frames.',font=fh,fill=(230,230,230))
for i,(dr,f,lab) in enumerate(T):
    c,im,(x0,y0)=tile(dr,f)
    cx=(i%8)*187+2; cy=HEAD+(i//8)*(C+LH)
    S.paste(c,(cx,cy))
    col=(255,200,90) if 'FINAL' in lab else (240,240,240)
    d.text((cx+2,cy+C+2),f'{f}  feb6a5e6',font=f1,fill=col)
    d.text((cx+2,cy+C+16),lab,font=f2,fill=col)
    if f==6662:
        sm=im.resize((330,186),Image.LANCZOS); ds=ImageDraw.Draw(sm); q=330/1920
        ds.rectangle((x0*q,y0*q,(x0+C)*q,(y0+C)*q),outline=(255,220,0),width=1)
        S.paste(sm,(cx+187,cy)); d.text((cx+189,cy+C+2),'6662 whole frame, small',font=f1,fill=(240,240,240)); d.text((cx+189,cy+C+16),'yellow box = the cut at left',font=f2,fill=(190,190,190))
S.save('/tmp/sheetA.png'); print(S.size,S.size[0]*S.size[1])
