import sys,glob
from PIL import Image, ImageDraw
d,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
fs=sorted(glob.glob(d+'/*.png')); h=w*9//16; rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h)); dr=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    S.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
    s=float(f.split('ab-')[1][:-4]); dr.text(((i%cols)*w+3,(i//cols)*h+2),str(round((s)*60+4758)),fill=(255,255,0))
S.save(out); print(S.size)
