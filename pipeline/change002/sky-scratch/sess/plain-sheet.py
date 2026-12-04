from PIL import Image, ImageDraw, ImageFont
import sys
head=sys.argv[1]
fs=[(8258,'slam-ring'),(9250,'change-wide'),(9398,'beams-side')]
W,H,L,T=544,306,22,30
im=Image.new('RGB',(2*W,T+3*(H+L)),(18,18,20)); d=ImageDraw.Draw(im)
try: fn=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
except Exception: fn=fb=ImageFont.load_default()
d.text((8,7),f'r2-plain: the far ground and its rim. Left BEFORE (54b07308), right AFTER ({head}); both drawn in the local join with camera a8dca50c, 1920x1080',fill=(235,235,235),font=fb if False else fn)
for r,(f,row) in enumerate(fs):
    for c,(tag,name) in enumerate((('b1','BEFORE'),('b4','AFTER'))):
        a=Image.open(f'J/{tag}-f{f:06d}.png').convert('RGB').resize((W,H),Image.LANCZOS)
        y=T+r*(H+L)
        d.text((c*W+8,y+4),f"frame {f}  row '{row}'  {name}",fill=(235,235,235),font=fn)
        im.paste(a,(c*W,y+L))
im.save('send/r2-plain.png'); print(im.size, im.size[0]*im.size[1]/1e6)
