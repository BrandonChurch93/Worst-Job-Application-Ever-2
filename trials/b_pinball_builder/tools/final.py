import json, sys
from PIL import Image, ImageDraw
W=1500; lab=12
cw,ch=166,130
tw,th=250,141
H=3*(ch+lab)+2*(th+lab)
S=Image.new('RGB',(W,H),(0,0,0)); d=ImageDraw.Draw(S)
cx,cy=int(sys.argv[1]),int(sys.argv[2])
for i in range(25):
    im=Image.open(f'/tmp/hhd/{i:04d}.png').convert('RGB')
    x,y=(i%9)*cw,(i//9)*(ch+lab)
    S.paste(im.crop((cx-cw,cy-ch,cx+cw,cy+ch)).resize((cw,ch),Image.LANCZOS),(x,y+lab)); d.text((x+2,y),f'{6908+i} low, half size',fill=(255,255,255))
for j,i in enumerate((11,17)):
    im=Image.open(f'/tmp/hhd/{i:04d}.png').convert('RGB').resize((cw,93),Image.LANCZOS)
    x,y=(7+j)*cw,2*(ch+lab); S.paste(im,(x,y+lab)); d.text((x+2,y),f'{6908+i} low, whole',fill=(255,255,255))
y0=3*(ch+lab)
for i,(t,f) in enumerate(zip(['31.80','31.87','31.93','32.00','32.07','32.13'],[6666,6670,6674,6678,6682,6686])):
    im=Image.open(f'/tmp/fin/fin-{t}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
    S.paste(im,(i*tw,y0+lab)); d.text((i*tw+2,y0),f'{f} rail camera',fill=(255,255,255))
y1=y0+th+lab
tiles=[('/tmp/ap0/ap0-35.37.png','6880 save camera, before'),('/tmp/fin/fin-35.37.png','6880 save camera, after'),('/tmp/ap0/ap0-36.20.png','6930 low view, before'),('/tmp/fin/fin-36.20.png','6930 low view, after')]
for i,(p,c) in enumerate(tiles):
    im=Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS)
    S.paste(im,(i*tw,y1+lab)); d.text((i*tw+2,y1),c,fill=(255,255,255))
try:
    sp=json.load(open('/tmp/speed.json'))
    x0,pw,ph=4*tw+8,W-4*tw-16,th-14
    d.text((x0,y1),'clear ball, balls a second, 33.1 to 36.3 s (line at 25, top 42)',fill=(255,255,255))
    yb=y1+lab+ph
    d.line((x0,yb-25/42*ph,x0+pw,yb-25/42*ph),fill=(90,90,90))
    d.line((x0,yb,x0+pw,yb),fill=(90,90,90)); d.line((x0,yb-ph,x0+pw,yb-ph),fill=(90,90,90))
    pts=[(x0+(t-33.1)/3.2*pw, yb-min(42,v)/42*ph) for t,v in sp]
    d.line(pts,fill=(255,200,60))
except Exception as e: print('no plot',e)
S.save('/tmp/r2-0700.png'); print(S.size,S.size[0]*S.size[1]/1e6)
