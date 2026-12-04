from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
import sys
box=tuple(int(v) for v in sys.argv[1].split(','))
fr=(8770,8800,8830,8860)
w=box[2]-box[0]; h=box[3]-box[1]
im=Image.new('RGB',(4*w+5*4,2*h+3*4),(11,11,12)); d=ImageDraw.Draw(im)
for r,name in enumerate(('echo-on','echo-off')):
    for k,n in enumerate(fr):
        t=Image.open('/tmp/k1/%s/f%06d.png'%(name,n)).crop(box)
        x=4+k*(w+4); y=4+r*(h+4); im.paste(t,(x,y))
        d.rectangle([x,y,x+118,y+19],fill=(0,0,0)); d.text((x+3,y+2),'%d %s'%(n,name[5:].upper()),font=f,fill=(255,255,255))
im.save('/tmp/k1/out/k1b-echo-pair.png'); print(im.size, im.size[0]*im.size[1]/1e6)
