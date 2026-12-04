import sys, glob
from PIL import Image, ImageDraw
tag=sys.argv[1]; fs=sorted(glob.glob(f'K/{tag}[0-9]*-f*.png'), key=lambda p:int(p.split('-f')[1][:-4]))
z=4; cw,chh=96,96; im=Image.new('RGB',(len(fs)*cw*z,chh*z+14),(18,18,20)); d=ImageDraw.Draw(im)
for i,p in enumerate(fs):
    a=Image.open(p).convert('RGB').crop((709,372,709+cw,372+chh)).resize((cw*z,chh*z),Image.NEAREST)
    im.paste(a,(i*cw*z,0)); d.text((i*cw*z+3,chh*z+1),p.split('-f')[1][:-4],fill=(230,230,230))
im.save(f'_{tag}.png'); print(im.size)
