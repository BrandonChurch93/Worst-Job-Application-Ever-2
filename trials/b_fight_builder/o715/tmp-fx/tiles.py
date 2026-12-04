# python3 tiles.py out.png tag first last [cols] [tw]  : whole frames tiled, frame number written on each
import sys,os
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out,tag,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
cols=int(sys.argv[5]) if len(sys.argv)>5 else 3; tw=int(sys.argv[6]) if len(sys.argv)>6 else 476
th=round(tw*9/16)
fr=[f for f in range(a,b+1) if os.path.exists(f'{D}/{tag}-f{f:06d}.png')]
rows=(len(fr)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*th),(16,16,16)); d=ImageDraw.Draw(S)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
for i,f in enumerate(fr):
    x,y=(i%cols)*tw,(i//cols)*th
    S.paste(Image.open(f'{D}/{tag}-f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y))
    t=str(f); w=d.textlength(t,font=font); d.rectangle([x+2,y+2,x+w+10,y+20],fill=(0,0,0)); d.text((x+6,y+3),t,font=font,fill=(255,255,255))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
