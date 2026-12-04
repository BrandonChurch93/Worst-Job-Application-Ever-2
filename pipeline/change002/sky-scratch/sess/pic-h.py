from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
L=18; RW=[(960,[1412,2599,3707],(0,476,270,540)),(1366,[460,1412,3707],(0,700,270,768))]
Wd=6*270; Hrow=68
im=Image.new('RGB',(Wd,2*(Hrow+L)+L+240),(20,20,20)); d=ImageDraw.Draw(im)
for j,(name,dirn) in enumerate([('BEFORE','old'),('AFTER','new')]):
    y=j*(Hrow+L); x=0
    for W,scrolls,box in RW:
        for s in scrolls:
            a=Image.open(f'/tmp/sess/H/{dirn}/row-{W}-{s}.png').convert('RGB').crop(box)
            d.text((x+4,y+3),f'{name} {W} wide, scroll {s}',fill=(235,235,235),font=f)
            im.paste(a,(x,y+L)); x+=270
y=2*(Hrow+L)
for j,(name,dirn) in enumerate([('BEFORE','old'),('AFTER','new')]):
    try:
        a=Image.open(f'/tmp/sess/H/{dirn}/cap-960.png').convert('RGB').crop((240,300,720,540))
        d.text((j*810+4,y+3),f'{name} the caption at the foot, 960x540, x 240 to 720, y 300 to 540, real size',fill=(235,235,235),font=f)
        im.paste(a,(j*810,y+L))
    except Exception as e: print('no',dirn,e)
im.save('/tmp/sess/H/order-g2.png'); print(im.size, im.size[0]*im.size[1])
