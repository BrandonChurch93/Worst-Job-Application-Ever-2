import sys
from PIL import Image, ImageDraw, ImageFont
rev=sys.argv[1]; out=sys.argv[2]; head=sys.argv[3]; lab=sys.argv[4]; sub=sys.argv[5]
W=960; H=34+2*(225+16)+2*(308+16)
im=Image.new('RGB',(W,H),(14,14,14)); d=ImageDraw.Draw(im)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
d.text((6,4),head,fill=(255,255,255),font=f); d.text((6,18),sub,fill=(200,200,200),font=f)
rows=[('5143','36.02',6919),('5145','36.05',6921)]
for r,(p,s,F) in enumerate(rows):
    y=34+r*241
    a=Image.open(f'{rev}/p-{p}.png').convert('RGB'); b=Image.open(f'/tmp/thr14/ab-{s}.png').convert('RGB')
    im.paste(a.resize((400,225),Image.LANCZOS),(40,y+16)); im.paste(b.resize((400,225),Image.LANCZOS),(520,y+16))
    d.text((46,y+2),f'{F} (played {p}), {lab}, whole frame',fill=(255,255,255),font=f); d.text((526,y+2),f'{F}, a63e68ff alone (the closed pair), whole frame',fill=(255,255,255),font=f)
box=(0,335,300,540)
for r,(p,s,F) in enumerate(rows):
    y=34+2*241+r*324
    a=Image.open(f'{rev}/p-{p}.png').convert('RGB').crop(box).resize((450,308),Image.LANCZOS); b=Image.open(f'/tmp/thr14/ab-{s}.png').convert('RGB').crop(box).resize((450,308),Image.LANCZOS)
    im.paste(a,(15,y+16)); im.paste(b,(495,y+16))
    d.text((21,y+2),f'{F} south-west corner at 1.5x, {lab}',fill=(255,255,255),font=f); d.text((501,y+2),f'{F} south-west corner at 1.5x, a63e68ff alone',fill=(255,255,255),font=f)
im.save(out); print(im.size, im.size[0]*im.size[1])
