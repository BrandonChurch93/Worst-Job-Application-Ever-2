import sys
from PIL import Image, ImageDraw, ImageFont
src='/tmp/slice-4284/frames'
frames=[int(x) for x in sys.argv[2:]]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',16)
W,H,L=480,270,26
sheet=Image.new('RGB',(W*3,(H+L)*2),(18,18,18))
d=ImageDraw.Draw(sheet)
for i,f in enumerate(frames):
    im=Image.open(f'{src}/f-{f:05d}.png').convert('RGB')
    assert im.size==(960,540), im.size
    x,y=(i%3)*W,(i//3)*(H+L)
    sheet.paste(im.resize((W,H),Image.LANCZOS),(x,y))
    d.text((x+8,y+H+4),f'played {f}, whole frame, draft',font=font,fill=(235,235,235))
sheet.save(sys.argv[1],optimize=True)
print(sheet.size, sheet.size[0]*sheet.size[1]/1e6,'MP')
