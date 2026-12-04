import sys,glob,os
from PIL import Image, ImageChops, ImageStat
dirs=sys.argv[1].split(','); a=int(sys.argv[2]); b=int(sys.argv[3]); base=int(sys.argv[4]) if len(sys.argv)>4 else 3516
def load(n):
    for d in dirs:
        f='%s/f%06d.png'%(d,base+n)
        if os.path.exists(f): return Image.open(f).convert('L').resize((960,540))
    return None
prev=load(a-1)
for n in range(a,b+1):
    im=load(n)
    if im is None: print(n,'none'); prev=None; continue
    m=ImageStat.Stat(im).mean[0]
    c=ImageStat.Stat(ImageChops.difference(im,prev)).mean[0] if prev is not None else float('nan')
    print(n,'mean %.1f change %.1f'%(m,c)); prev=im
