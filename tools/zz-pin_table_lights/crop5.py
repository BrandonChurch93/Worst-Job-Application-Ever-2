import sys
from PIL import Image
C={568:(413,361),580:(438,107),604:(453,239),646:(478,208),652:(471,190)}
ds=sys.argv[1:]
sh=Image.new('RGB',(5*280,280*len(ds)))
for j,d in enumerate(ds):
    for i,(n,(x,y)) in enumerate(C.items()):
        im=Image.open('/tmp/%s/f%06d.png'%(d,3516+n)).convert('RGB')
        sh.paste(im.crop((x-100,y-100,x+100,y+100)).resize((280,280),Image.LANCZOS),(i*280,j*280))
sh.save('/tmp/crop5-%s.png'%'-'.join(ds))
