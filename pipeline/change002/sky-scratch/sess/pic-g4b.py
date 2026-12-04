import sys
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
D='/home/user/workspace/wjae/out/work/captions-g4mhd/'
live=sys.argv[1] if len(sys.argv)>1 else None
box=(800,660,1200,880); w,h=400,220; L=18
H=2*(h+L)+(2*L+260 if live else 0)
im=Image.new('RGB',(1200,H),(20,20,20)); d=ImageDraw.Draw(im)
for j,name in enumerate(['BEFORE: the phrase picture laid over the frame','AFTER: the frame\'s own picture with the hole']):
    for i,fr in enumerate([8700,8710,8720]):
        a=Image.open(f'{D}040-boss.unfold.2-0-frame-{fr}.png').convert('RGBA')
        c=Image.open(f'{D}040-boss.unfold.2-0.png' if j==0 else f'{D}040-boss.unfold.2-0-hole-{fr}.png').convert('RGBA')
        a.alpha_composite(c); x=i*w; y=j*(h+L)
        d.text((x+4,y+3),f'{name.split(":")[0]}, film frame {fr}, real size, x 800-1200 y 660-880',fill=(235,235,235),font=f)
        im.paste(a.convert('RGB').crop(box),(x,y+L))
if live:
    y=2*(h+L)
    c=Image.open(live).convert('RGB')
    a,b=sys.argv[2].split('|')
    d.text((4,y+3),a,fill=(235,235,235),font=f); d.text((4,y+L+3),b,fill=(235,235,235),font=f)
    im.paste(c,(0,y+2*L)); im.paste(c.resize((c.width*2,c.height*2),Image.LANCZOS),(c.width+20,y+2*L))
if live:
    D2='/home/user/workspace/wjae/out/work/captions-g4m/'
    b=Image.open(D2+'044-boss.finish.0-2-frame-9808.png').convert('RGBA')
    x0=800; y0=2*(h+L)
    for j,(nm,pf) in enumerate([('AS BUILT: the shout whole, film frame 9808 at 960x540','044-boss.finish.0-2.png'),('RULED OUT, not built: the shout with a hole, frame 9808','044-boss.finish.0-2-hole-9808.png')]):
        a=b.copy(); a.alpha_composite(Image.open(D2+pf).convert('RGBA'))
        yy=y0+j*(L+110)
        d.text((x0+4,yy+3),nm,fill=(235,235,235),font=f)
        im.paste(a.convert('RGB').crop((230,30,630,140)),(x0,yy+L))
im.save(sys.argv[3] if len(sys.argv)>3 else '/tmp/sess/H/order-g4.png'); print(im.size, im.size[0]*im.size[1])
