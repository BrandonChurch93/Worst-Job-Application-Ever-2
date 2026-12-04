import sys
from PIL import Image
d=sys.argv[1]; fr=[int(x) for x in sys.argv[2].split(',')]; out=sys.argv[3]; cols=int(sys.argv[4]) if len(sys.argv)>4 else 2
w,h=720,405
rows=(len(fr)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h))
for i,f in enumerate(fr):
    S.paste(Image.open('%s/f%06d.png'%(d,f)).convert('RGB').resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
S.save(out); print(S.size)
