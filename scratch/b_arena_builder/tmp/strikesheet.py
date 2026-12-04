from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
# 84a: whole frames at 960
A=Image.open('/tmp/p197-9562-S0.png').convert('RGB'); B=Image.open('/tmp/p197-9562-S4.png').convert('RGB')
S=Image.new('RGB',(1920,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 84a: the far stroke's cold light on the near smoke column, film frame 9562 whole at 960 (tier draft). SCRATCH ONLY, not committed.",font=font(12),fill=(240,240,240))
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike patch (uncommitted) [+ my trial in src/arena/lava/fire.ts on the right].",font=font(12),fill=(240,240,240))
d.text((8,32),"Light state: the storm dusk of the fall (FALL 9558 to DOWN 9607), the far stroke at strength 1 (farStrikeNow().k = 1 on 9562).",font=font(12),fill=(240,240,240))
S.paste(A,(0,HH)); S.paste(B,(960,HH)); lab(d,0,HH,"9562 WITHOUT (the sky's patch alone)"); lab(d,960,HH,"9562 WITH the cold flank (my trial)")
S.save('/tmp/c8s-arena-sheet84a.png',optimize=True); print('84a',S.size,round(S.size[0]*S.size[1]/1e6,3))
# 84b: column at real size (1920 draw) + 9569 at 960 crops
A=Image.open('/tmp/s197-9562-S0.png').convert('RGB'); B=Image.open('/tmp/s197-9562-S4.png').convert('RGB')
c=(1390,0,1800,690); w=c[2]-c[0]; h=c[3]-c[1]
c2=(660,0,940,345); w2=c2[2]-c2[0]; h2=c2[3]-c2[1]
S=Image.new('RGB',(2*w+w2,HH+h),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 84b: the same column at REAL SIZE (1920 draw, cut x 1390 to 1800, y 0 to 690), 9562; right: 9569 at 960 (strength 0.5). SCRATCH ONLY.",font=font(12),fill=(240,240,240))
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike patch (uncommitted) [+ my trial in fire.ts where marked WITH].",font=font(12),fill=(240,240,240))
d.text((8,32),"Light state: the storm dusk of the fall; the far stroke lit at strength 1 on 9562, 0.5 on 9569 (the second flash).",font=font(12),fill=(240,240,240))
S.paste(A.crop(c),(0,HH)); S.paste(B.crop(c),(w,HH)); lab(d,0,HH,"9562 WITHOUT, real size"); lab(d,w,HH,"9562 WITH, real size")
C=Image.open('/tmp/p197-9569-S0.png').convert('RGB').crop(c2); D=Image.open('/tmp/p197-9569-S4.png').convert('RGB').crop(c2)
S.paste(C,(2*w,HH)); S.paste(D,(2*w,HH+h2)); lab(d,2*w,HH,"9569 WITHOUT, at 960"); lab(d,2*w,HH+h2,"9569 WITH (0.5), at 960")
S.save('/tmp/c8s-arena-sheet84b.png',optimize=True); print('84b',S.size,round(S.size[0]*S.size[1]/1e6,3))
