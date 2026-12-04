import sys
from PIL import Image
tag=sys.argv[1]; frames=sys.argv[2].split(','); box=tuple(int(v) for v in sys.argv[3].split(',')); z=float(sys.argv[4]) if len(sys.argv)>4 else 1
ims=[Image.open(f'K/{tag}-f{f}.png').convert('RGB').crop(box) for f in frames]
ims=[i.resize((int(i.width*z),int(i.height*z)),Image.NEAREST) for i in ims]
w=Image.new('RGB',(sum(i.width for i in ims)+4*(len(ims)-1),ims[0].height),(0,0,0)); x=0
for i in ims: w.paste(i,(x,0)); x+=i.width+4
w.save(f'K/cut-{tag}.png'); print(w.size)
