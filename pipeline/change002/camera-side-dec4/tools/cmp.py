import sys,hashlib
from PIL import Image, ImageChops
a,b=sys.argv[1],sys.argv[2]
for f in sys.argv[3:]:
    pa,pb=f"{a}/f{int(f):06d}.png",f"{b}/f{int(f):06d}.png"
    A=Image.open(pa).convert('RGB');B=Image.open(pb).convert('RGB')
    d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v else 0)
    n=sum(1 for v in d.getdata() if v)
    print(f, n,'of',A.size[0]*A.size[1], d.getbbox(), hashlib.md5(A.tobytes()).hexdigest(), hashlib.md5(B.tobytes()).hexdigest())
