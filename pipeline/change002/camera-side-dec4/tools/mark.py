import sys
from PIL import Image, ImageDraw
src,out,nplate=sys.argv[1],sys.argv[2],int(sys.argv[3])
im=Image.open(src); d=ImageDraw.Draw(im); W,H=im.size
cells=[(x,y) for y in range(0,H,540) for x in range(0,W,960)]
for i,(ox,oy) in enumerate(cells):
    if i<nplate: d.rectangle([ox+255,oy+366,ox+705,oy+414],outline=(0,255,0),width=2)
    d.line([ox+192,oy,ox+192,oy+540],fill=(255,255,0)); d.line([ox+768,oy,ox+768,oy+540],fill=(255,255,0))
im.save(out,quality=85)
