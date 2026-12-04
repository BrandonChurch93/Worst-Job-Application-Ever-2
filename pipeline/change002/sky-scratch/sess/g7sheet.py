import json, numpy as np
from PIL import Image, ImageDraw, ImageFont
R='/home/user/workspace/wjae/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
G='/tmp/sess/G6/'
K=json.load(open(R+'pipeline/change002/shell-film-captions.json'))
def cap(f):
    for x in K['captions']:
        if x['first']<=f<=x['last']: return x
def laid(f):
    a=Image.open(G+f'frame-{f}.png').convert('RGBA'); x=cap(f)
    a.alpha_composite(Image.open(R+x['file']).convert('RGBA')); return a.convert('RGB'),x
FS=[8600,8650,8690,8715,8724,8745,8770]
W,H=400,225; LB=20; CH=190; CW=780
S=Image.new('RGB',(1600,LB+H+LB+H+24+CH),(24,24,24)); d=ImageDraw.Draw(S)
for i,f in enumerate(FS):
    im,x=laid(f); cx,cy=(i%4)*W,(i//4)*(H+LB)
    d.text((cx+4,cy+3),f'{f}  "{x["words"]}"  box y {x["panel"]["box"][1]:.0f} to {x["panel"]["box"][1]+x["panel"]["box"][3]:.0f}',fill=(235,235,235),font=F)
    S.paste(im.resize((W,H),Image.LANCZOS),(cx,cy+LB))
d.multiline_text((3*W+10,H+LB+LB+6),'Whole frames of the film, 1920 by 1080,\nshown at 400 by 225. Draft tier.\nThe caption pictures of this lane\n(its kept list) are laid over them.\nBelow: frames 8715 and 8770 at real size,\nx 570 to 1350, y 890 to 1080.',fill=(235,235,235),font=F,spacing=5)
y=LB+H+LB+H
for j,f in enumerate((8715,8770)):
    im,x=laid(f); cx=j*(CW+40)
    d.text((cx+4,y+5),f'{f} at real size',fill=(235,235,235),font=F)
    S.paste(im.crop((570,890,570+CW,1080)),(cx,y+24))
S.save('/tmp/sess/G7/order-g7.png'); print(S.size,S.size[0]*S.size[1])
