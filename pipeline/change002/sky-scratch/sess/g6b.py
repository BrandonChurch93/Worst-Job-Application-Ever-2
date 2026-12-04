import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
G='/tmp/sess/G6/'; D='/home/user/workspace/wjae/out/work/captions-g4mhd/'
P=Image.open(D+'040-boss.unfold.2-0.png').convert('RGBA')
def placed(f,dx,dy):
    a=Image.open(G+f'frame-{f}.png').convert('RGBA')
    L=Image.new('RGBA',a.size,(0,0,0,0)); L.paste(P,(dx,dy))
    a.alpha_composite(L); return a.convert('RGB')
if __name__=='__main__':
    dx,dy,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    fs=[int(x) for x in sys.argv[4].split(',')]
    sc=float(sys.argv[5]) if len(sys.argv)>5 else 1/3
    w,h=int(1920*sc),int(1080*sc); cols=3
    im=Image.new('RGB',(cols*w,((len(fs)+cols-1)//cols)*h)); d=ImageDraw.Draw(im)
    for i,f in enumerate(fs):
        x,y=(i%cols)*w,(i//cols)*h
        im.paste(placed(f,dx,dy).resize((w,h),Image.LANCZOS),(x,y)); d.text((x+4,y+3),str(f),fill=(255,0,0),font=F)
    im.save(out); print(im.size)
