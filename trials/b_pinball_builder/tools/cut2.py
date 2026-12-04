import sys
from PIL import Image, ImageDraw
# usage: cut2.py OUT W H  label:dir ... -- file:cx:cy ...
out=sys.argv[1]; W=int(sys.argv[2]); H=int(sys.argv[3])
i=sys.argv.index('--'); dirs=[a.split(':') for a in sys.argv[4:i]]; cuts=[a.split(':') for a in sys.argv[i+1:]]
im=Image.new('RGB',(W*len(cuts),(H+18)*len(dirs)),(0,0,0)); d=ImageDraw.Draw(im)
for r,(lab,dr) in enumerate(dirs):
    for c,(f,cx,cy) in enumerate(cuts):
        src=Image.open(f'{dr}/{f}').convert('RGB'); cx=int(cx); cy=int(cy)
        x0=max(0,min(src.width-W,cx-W//2)); y0=max(0,min(src.height-H,cy-H//2))
        im.paste(src.crop((x0,y0,x0+W,y0+H)),(c*W,r*(H+18)+18))
        fr=4758+int(float(f.split('-')[-1][:-4])*60+0.5)
        d.text((c*W+4,r*(H+18)+3),f'film frame {fr}  {lab}  real size',fill=(255,255,255))
im.save(out); print(im.size, im.width*im.height/1e6)
