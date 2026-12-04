# python3 cap.py in.png out.png x y "line|line|..."  writes a caption block at x,y
import sys
from PIL import Image, ImageDraw, ImageFont
im=Image.open(sys.argv[1]).convert('RGB'); d=ImageDraw.Draw(im); x=int(sys.argv[3]); y=int(sys.argv[4])
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
for n,l in enumerate(sys.argv[5].split('|')):
    w=d.textlength(l,font=font); d.rectangle([x-4,y+n*22-2,x+w+4,y+n*22+19],fill=(0,0,0)); d.text((x,y+n*22),l,font=font,fill=(255,255,255))
im.save(sys.argv[2]); print(sys.argv[2], im.size, im.size[0]*im.size[1]/1e6)
