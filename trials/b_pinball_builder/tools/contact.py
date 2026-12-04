import sys,os,glob
from PIL import Image, ImageDraw, ImageFont
d=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 4
fs=sorted(glob.glob(d+'/ab-*.png'))
if len(sys.argv)>4: fs=[f for f in fs if any(k in f for k in sys.argv[4].split(','))]
w=1500//cols; h=w*9//16
rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(1500,rows*(h+16)),(18,18,18)); dr=ImageDraw.Draw(S)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
for i,p in enumerate(fs):
    im=Image.open(p).convert('RGB').resize((w-2,h),Image.LANCZOS)
    x=(i%cols)*w; y=(i//cols)*(h+16)
    S.paste(im,(x,y)); t=float(os.path.basename(p)[3:-4]); dr.text((x+2,y+h+1),'%d %s'%(round(4758+t*60),os.path.basename(d)),font=f,fill=(230,230,230))
S.save(out); print(S.size)
