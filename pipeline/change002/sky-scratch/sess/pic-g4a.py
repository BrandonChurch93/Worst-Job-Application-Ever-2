import sys
from PIL import Image
D=sys.argv[1]; s=float(sys.argv[2]); out=sys.argv[3]
box=tuple(int(v*s) for v in (700,640,1220,900)); w,h=box[2]-box[0],box[3]-box[1]
fr=[8700,8710,8720]
im=Image.new('RGB',(3*w,2*h),(20,20,20))
for i,f in enumerate(fr):
    base=Image.open(f'{D}/040-boss.unfold.2-0-frame-{f}.png').convert('RGBA')
    a=base.copy(); a.alpha_composite(Image.open(f'{D}/040-boss.unfold.2-0.png').convert('RGBA'))
    b=base.copy(); b.alpha_composite(Image.open(f'{D}/040-boss.unfold.2-0-hole-{f}.png').convert('RGBA'))
    im.paste(a.convert('RGB').crop(box),(i*w,0)); im.paste(b.convert('RGB').crop(box),(i*w,h))
im.save(out); print(im.size)
