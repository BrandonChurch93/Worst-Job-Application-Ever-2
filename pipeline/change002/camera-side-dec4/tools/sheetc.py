from PIL import Image, ImageDraw, ImageFont
import sys
rows=[
 ("1 DIVE onto the face, one move","9667 to 9697, 30 f","from above to the face key, no cut",[9670,9682,9695]),
 ("2 FACE, held, slow push in","9697 to 9781, 84 f","az -120 el -3, fov 54",[9699,9741,9777]),
 ("3 LOW WIDE from the side","9781 to 9837, 57 f","az -318 to -314, el -8.4, 380 to 290 px, fov 60",[9783,9812,9834]),
 ("4 BEHIND, over the shoulder","9838 to 9890, 53 f","az -195 el 14, 318 to 300 px, fov 56",[9838,9864,9889]),
 ("5 RISE to the top, a move","9891 to 9939, 48 f","no cut, behind key to the top key",[9895,9915,9935]),
 ("6 UP TOP","9939 on","top key held to 9963, then the one-take turn",[9941,9975,10030]),
 ("7 AFTER, the page's view","","the ground round where he stood",[10100,10200,10300]),
]
TW,TH,LW=240,135,170
W=LW+3*TW+6; H=len(rows)*(TH+2)
out=Image.new('RGB',(W,H),(11,11,12))
d=ImageDraw.Draw(out)
try:
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
except Exception:
    f=fb=ImageFont.load_default()
def wrap(t,n=26):
    o=[];l=''
    for w in t.split():
        if len(l)+len(w)+1>n: o.append(l); l=w
        else: l=(l+' '+w).strip()
    o.append(l); return o
for i,(name,fr,lens,frames) in enumerate(rows):
    y=i*(TH+2)
    yy=y+6
    for l in wrap(name,24): d.text((6,yy),l,font=fb,fill=(240,240,240)); yy+=14
    d.text((6,yy+2),fr,font=f,fill=(255,200,90)); yy+=18
    for l in wrap(lens,27): d.text((6,yy),l,font=f,fill=(170,170,170)); yy+=13
    for j,n in enumerate(frames):
        im=Image.open('/tmp/k1/sbc/f%06d.png'%n).resize((TW,TH),Image.LANCZOS)
        out.paste(im,(LW+j*(TW+2),y))
        d.text((LW+j*(TW+2)+4,y+TH-14),str(n),font=f,fill=(255,255,255))
out.save('/tmp/k1/out/k1c-storyboard.png'); print(out.size, W*H/1e6)
