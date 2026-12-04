import sys, os
from PIL import Image, ImageChops, ImageStat
d=sys.argv[1]; ns=[int(x) for x in sys.argv[2:]]
def im(n):
    p=f'{d}/f{n+3516:06d}.png'
    return Image.open(p).convert('RGB').resize((960,540)) if os.path.exists(p) else None
prev=None
for n in ns:
    a=im(n)
    if a is None: print(n,'MISSING'); prev=None; continue
    if prev is not None:
        st=ImageStat.Stat(ImageChops.difference(prev[1],a))
        print(f'{prev[0]}->{n}: {sum(st.mean)/3:.1f}')
    prev=(n,a)
