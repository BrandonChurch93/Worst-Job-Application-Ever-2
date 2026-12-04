import sys
from PIL import Image, ImageDraw
# cut3.py OUT W H SCALE label:dir ... -- file:cx:cy ...   (rows = files, cols = dirs)
out=sys.argv[1]; W=int(sys.argv[2]); H=int(sys.argv[3]); S=float(sys.argv[4])
i=sys.argv.index('--'); dirs=[a.split(':') for a in sys.argv[5:i]]; cuts=[a.split(':') for a in sys.argv[i+1:]]
im=Image.new('RGB',(W*len(dirs),(H+18)*len(cuts)),(0,0,0)); d=ImageDraw.Draw(im)
sw=int(W/S); sh=int(H/S)
for c,(lab,dr) in enumerate(dirs):
    for r,(f,cx,cy) in enumerate(cuts):
        src=Image.open(f'{dr}/{f}').convert('RGB'); cx=int(cx); cy=int(cy)
        x0=max(0,min(src.width-sw,cx-sw//2)); y0=max(0,min(src.height-sh,cy-sh//2))
        t=src.crop((x0,y0,x0+sw,y0+sh))
        if S!=1: t=t.resize((W,H),Image.LANCZOS)
        im.paste(t,(c*W,r*(H+18)+18))
        fr=4758+int(float(f.split('-')[-1][:-4])*60+0.5)
        d.text((c*W+4,r*(H+18)+3),f'film frame {fr}  {lab}  {"real size" if S==1 else str(S)+" of real size"}, review',fill=(255,255,255))
im.save(out); print(im.size, im.width*im.height/1e6)
