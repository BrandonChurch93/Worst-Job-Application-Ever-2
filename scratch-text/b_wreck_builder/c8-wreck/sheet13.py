import sys
from PIL import Image, ImageDraw, ImageFont
head=sys.argv[1]
W,H=460,259
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
a=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB')
m=Image.open('s13/top/f8960.png').convert('RGB'); sm=m.size[0]/1920
box=(380,560,620,1040)
ca=a.crop((1090,426,1570,696)).resize((W,H),Image.LANCZOS)
box=(372,560,642,1040)
cm=m.crop(tuple(int(v*sm) for v in (1365,420,1635,900))).rotate(90,expand=True).resize((W,H),Image.LANCZOS)
def low(p): return Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS)
tiles=[
 (ca,"His approved picture: the beam's trench"),
 (cm,"Mine at the same scale: frame 8960 from above, turned"),
 (low('s13/f8380.png'),"8380: the arrow drags itself along the floor"),
 (low('s13/f8184.png'),"8184: the pane bursts, 6 frames after the shot"),
 (low('s13/f8188.png'),"8188: the pane bursts, 10 frames after the shot"),
 (low('s13/f8252.png'),"8252: the slam's shock lifts the plates"),
 (low('s13/f9160.png'),"9160: the stump beside the arrow"),
 (low('s13/f9620.png'),"9620: the boss is down, my wounds drawn"),
 (low('s13/off/f9620.png'),"9620: the same frame without my wounds"),
]
o=Image.new('RGB',(W*3,H*3),'black'); d=ImageDraw.Draw(o)
for i,(im,t) in enumerate(tiles):
    x,y=(i%3)*W,(i//3)*H
    o.paste(im,(x,y))
    d.rectangle((x,y+H-19,x+W,y+H),fill=(0,0,0))
    d.text((x+5,y+H-17),t,font=font,fill=(255,255,255))
d.rectangle((0,0,W*3,0),fill=(0,0,0))
o.save('sheet13.png'); print(o.size, o.size[0]*o.size[1]/1e6)
