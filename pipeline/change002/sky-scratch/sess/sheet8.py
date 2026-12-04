from PIL import Image, ImageDraw, ImageFont
import sys, json
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
W,H,C,L=480,270,165,20
spec=json.load(open('/tmp/sess/sheet8.json'))
im=Image.new('RGB',(2*(W+C),3*(H+L)+16),(12,12,14)); d=ImageDraw.Draw(im)
for i,t in enumerate(spec['tiles']):
    x=(i%2)*(W+C); y=(i//2)*(H+L)
    src=Image.open('/tmp/sess/K/%s.png'%t['pic']).convert('RGB')
    assert src.size==(1920,1080)
    im.paste(src.resize((W,H),Image.LANCZOS),(x,y+L))
    cx,cy=t['cut']; cx=max(0,min(1920-C,cx-C//2)); cy=max(0,min(1080-H,cy-H//2))
    im.paste(src.crop((cx,cy,cx+C,cy+H)),(x+W,y+L))
    d.rectangle((x+W,y+L,x+W+C-1,y+L+H-1),outline=(90,90,90))
    d.text((x+4,y+4),t['label'],fill=(235,235,235),font=F)
d.text((4,3*(H+L)+2),spec['foot'],fill=(235,235,235),font=F)
im.save('/tmp/sess/send/%s.png'%spec['name']); print(im.size, im.size[0]*im.size[1]/1e6)
