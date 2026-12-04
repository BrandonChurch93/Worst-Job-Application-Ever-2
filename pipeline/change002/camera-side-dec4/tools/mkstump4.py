import numpy as np
from PIL import Image, ImageDraw, ImageFont
import stumpgap
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
CX0,CY0,CW,CH=260,110,300,250; FW,FH=320,180; G=6
W=G+3*(CW+G)+FW+G
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. The landing 9063 to 9065 through A9 and the stump: fight trial 3 above, trial 4 below."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + my scratch lens A9 (az -143, el 12, soft follow 0.9) + the fight helper's"),
(F,"patch: trial 3 (md5 c4e9b185, drawn 15:35Z to 15:40Z) or trial 4 (md5 294204d6, drawn 16:49Z to 16:51Z Dec 2). Film lengths on, 960x540 preview, draft tier."),
(F,"Cuts at real size (x 260 to 560, y 110 to 360 of the 960 frame); the whole frame of 9063 small at the right. Green: my outline of the stump, traced by eye."),
(F,"Gap = stump outline to the nearest point of his outline (his outline MEASURED by hiding him; the gap RECKONED, the stump being by eye). Card = his white body alone.")]
HH=8+len(head)*16+4; RH=CH+18+30
im=Image.new('RGB',(W,HH+2*RH+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
cap={('sd1012',9629):('gap 11 px, at his rear fist (393, 269)','card 47 px'),('sd1012',9630):('gap 10 px, at his rear fist (400, 267)','card 46 px'),('sd1012',9631):('gap 28 px, at his rear fist (419, 270)','card 49 px'),
     ('sd1013',9629):('gap 45 px, at (430, 268)','card 49 px'),('sd1013',9630):('gap 44 px, at (433, 276)','card 44 px'),('sd1013',9631):('gap 36 px, at (428, 256)','card 45 px')}
for j,(dd,name) in enumerate((('sd1012','TRIAL 3'),('sd1013','TRIAL 4'))):
    yy=HH+j*RH
    for i,f in enumerate((9629,9630,9631)):
        a=Image.open(f'{dd}/none-f{f:06d}.png').convert('RGB'); p=stumpgap.P[f]
        ImageDraw.Draw(a).line(p+[p[0]],fill=(0,255,0),width=1)
        x=G+i*(CW+G); im.paste(a.crop((CX0,CY0,CX0+CW,CY0+CH)),(x,yy+16))
        t=f'{name}: film frame {f-566} (played {f})'; d.text((x+1,yy+1),t,font=S,fill=(255,220,120))
        for k,t in enumerate(cap[(dd,f)]):
            assert d.textlength(t,font=S)<CW,t; d.text((x+1,yy+16+CH+2+k*13),t,font=S,fill=(225,225,225))
    x=G+3*(CW+G); a=Image.open(f'{dd}/none-f009629.png').convert('RGB')
    ImageDraw.Draw(a).rectangle((CX0,CY0,CX0+CW,CY0+CH),outline=(255,220,120),width=3)
    im.paste(a.resize((FW,FH),Image.LANCZOS),(x,yy+16)); d.text((x+1,yy+1),f'{name}: whole frame 9063, the cut boxed',font=S,fill=(255,220,120))
im.save('camera-stump-landing-trial4-9063-9065.png'); print(im.size, im.size[0]*im.size[1]/1e6)
