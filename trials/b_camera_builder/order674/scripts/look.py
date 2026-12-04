import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
d0,out=sys.argv[1],sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 3
fs=sorted(glob.glob(f'{d0}/f-*.png')); TW=(1392-6*(cols+1))//cols; TH=round(TW*540/960); LB=18; G=6
rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(1392,rows*(TH+LB+G)+G),(18,18,18)); d=ImageDraw.Draw(im)
for k,p in enumerate(fs):
    r,c=divmod(k,cols); x=G+c*(TW+G); y=G+r*(TH+LB+G); f=int(os.path.basename(p)[2:7])
    im.paste(Image.open(p).convert('RGB').resize((TW,TH),Image.LANCZOS),(x,y+LB)); d.text((x+2,y+2),f'{os.path.basename(d0)} own {f+391} played {f}',font=fb,fill=(255,220,120))
im.save(out); print(im.size)
