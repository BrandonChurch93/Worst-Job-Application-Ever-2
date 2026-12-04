import sys
from PIL import Image, ImageChops
a=Image.open(sys.argv[1]).convert('RGB'); b=Image.open(sys.argv[2]).convert('RGB')
d=ImageChops.difference(a,b).convert('L').point(lambda v:255 if v>0 else 0)
n=sum(1 for v in d.getdata() if v); print(a.size, n, d.getbbox())
