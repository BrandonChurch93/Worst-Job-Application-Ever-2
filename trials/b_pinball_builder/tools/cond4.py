import sys
from PIL import Image, ImageDraw, ImageFont
rev=sys.argv[1]; out=sys.argv[2]; head=sys.argv[3]; lab=sys.argv[4]
W=960; im=Image.new('RGB',(W,34+2*(270+16)+16+250),(14,14,14)); d=ImageDraw.Draw(im)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
except: f=ImageFont.load_default()
d.text((6,4),head,fill=(255,255,255),font=f)
d.text((6,18),'Review tier (8 samples). Left: '+lab+'. Right: the pair closed 1:59 PM MT on a63e68ff, my branch. Film frames of join cb4be3a6.',fill=(200,200,200),font=f)
rows=[('5143','36.02',6919),('5145','36.05',6921)]
for r,(p,s,F) in enumerate(rows):
    y=34+r*286
    a=Image.open(f'{rev}/p-{p}.png').convert('RGB'); b=Image.open(f'/tmp/thr14/ab-{s}.png').convert('RGB')
    im.paste(a.resize((480,270),Image.LANCZOS),(0,y+16)); im.paste(b.resize((480,270),Image.LANCZOS),(480,y+16))
    d.text((6,y+2),f'{F} (played {p}), {lab}',fill=(255,255,255),font=f); d.text((486,y+2),f'{F}, a63e68ff trial (closed pair)',fill=(255,255,255),font=f)
y=34+2*286
box=(0,330,210,540)
for i,(p,s,F,src) in enumerate([('5143','36.02',6919,'tip'),('5143','36.02',6919,'closed'),('5145','36.05',6921,'tip'),('5145','36.05',6921,'closed')]):
    path=f'{rev}/p-{p}.png' if src=='tip' else f'/tmp/thr14/ab-{s}.png'
    c=Image.open(path).convert('RGB').crop(box).resize((234,234),Image.LANCZOS); im.paste(c,(i*240+3,y+16))
    d.text((i*240+6,y+2),f'{F} south-west corner, {"tip + eight" if src=="tip" else "closed pair"}',fill=(255,255,255),font=f)
im.save(out); print(im.size, im.size[0]*im.size[1])
