import sys
from PIL import Image, ImageDraw, ImageFont
W,H,L=700,500,24
x0,y0=int(sys.argv[1]),int(sys.argv[2])
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
rows=[('s47/gF0/f10250.png',(x0,y0),'10250 from above. AS IT STANDS (pushed 86e743e9). FINAL setting, real size (film px).'),
      ('s47/gF1/f10250.png',(x0,y0),'10250 from above. MENDED: local trial, not committed. FINAL setting, real size (film px).'),
      ('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/finish-button-left.png',(850,320),'His approved picture of the button left behind, real size (not a film frame).')]
out=Image.new('RGB',(W,len(rows)*(H+L)),(20,20,20)); d=ImageDraw.Draw(out)
for i,(p,(x,y),t) in enumerate(rows):
    im=Image.open(p).convert('RGB'); assert im.size==(1920,1080), im.size
    out.paste(im.crop((x,y,x+W,y+H)),(0,i*(H+L)+L)); d.text((6,i*(H+L)+3),t,fill=(235,235,235),font=font)
out.save(sys.argv[3]); print(out.size, out.size[0]*out.size[1]/1e6,'MP')
