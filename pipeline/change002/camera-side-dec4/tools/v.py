import sys
from PIL import Image
d=sys.argv[1]; fr=[int(x) for x in sys.argv[2].split(',')]; cols=int(sys.argv[3]); w=int(sys.argv[4]); out=sys.argv[5]
h=round(w*9/16); rows=(len(fr)+cols-1)//cols
s=Image.new('RGB',(cols*w,rows*h))
for i,n in enumerate(fr):
    s.paste(Image.open(f'{d}/f{n:06d}.png').convert('RGB').resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
s.save(out); print(s.size)
