import sys
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f12=ImageFont.truetype(F,12); f11=ImageFont.truetype(F,11)
op=lambda p: Image.open(p).convert('RGB')
def band(w,lines,f=f12,h=16):
    b=Image.new('RGB',(w,h*len(lines)+4),(0,0,0)); d=ImageDraw.Draw(b)
    for i,t in enumerate(lines): d.text((4,2+i*h),t,fill=(255,255,255),font=f)
    return b
def stack(parts):
    W=max(p.size[0] for p in parts); H=sum(p.size[1] for p in parts); o=Image.new('RGB',(W,H),(0,0,0)); y=0
    for p in parts: o.paste(p,(0,y)); y+=p.size[1]
    return o
which=sys.argv[1]
S='scratch join, near side lens, draft setting, whole frame at half of film size (1 px here = 2 film px). LOCAL TRIAL, not committed.'
if which in('a','b'):
    fr=[9609,9611] if which=='a' else [9613,9615]
    parts=[]
    for f in fr:
        parts.append(band(960,[f'film frame {f}, AFTER: three plates of the old floor thrown by the boss\'s fall, steered through this lens. No marks drawn on the picture.']))
        parts.append(op(f's47/a4/f{f}.png'))
    parts.append(band(960,[S]))
    o=stack(parts); o.save(f'sheet60{which}.png'); print(o.size, o.size[0]*o.size[1]/1e6)
if which=='c':
    TW,TH=390,219
    rows=[('BEFORE (pushed d21202f0)',[('s47/t',9607),('s47/t',9609),('s47/t',9611)]),('AFTER (trial)',[('s47/a4',9607),('s47/a4',9609),('s47/a4',9611)]),('BEFORE (pushed d21202f0)',[('s47/b',9613),('s47/b',9615),('s47/t',9620)]),('AFTER (trial)',[('s47/a4',9613),('s47/a4',9615),('s47/a4',9620)])]
    parts=[band(TW*3,['THE FALL through the film\'s own lens, 9607 to 9620, before and after. Scratch join, near side lens, draft setting,','whole frames at 0.41 of draft size (1 px here = 4.9 film px). Too small for a look: the look is on sheets 60a, 60b, 60d.'],f11,14)]
    for name,ts in rows:
        r=Image.new('RGB',(TW*3,TH+18),(0,0,0)); d=ImageDraw.Draw(r)
        for i,(dr,f) in enumerate(ts):
            d.text((i*TW+4,2),f'{name}, film frame {f}',fill=(255,255,255),font=f11)
            r.paste(op(f'{dr}/f{f}.png').resize((TW,TH),Image.LANCZOS),(i*TW,18))
        parts.append(r)
    o=stack(parts); o.save('sheet60c.png'); print(o.size, o.size[0]*o.size[1]/1e6)
if which=='d':
    box=tuple(int(v) for v in sys.argv[2:6])
    im=op('s47/ah/f9615.png').crop(box)
    o=stack([band(im.size[0],[f'film frame 9615, AFTER, FINAL setting, REAL film px (1 px here = 1 film px), cut x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of 1920 by 1080.','Scratch join, near side lens. LOCAL TRIAL, not committed. No marks drawn on the picture.']),im])
    o.save('sheet60d.png'); print(o.size, o.size[0]*o.size[1]/1e6)
