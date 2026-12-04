import sys
from PIL import Image, ImageDraw
d0=sys.argv[1]; fs=[int(x) for x in sys.argv[2].split(',')]; cols=int(sys.argv[3]); tw=int(sys.argv[4]); out=sys.argv[5]
th=round(tw*9/16); rows=-(-len(fs)//cols)
s=Image.new('RGB',(cols*(tw+4),rows*(th+16)),(20,20,20)); d=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    x=(i%cols)*(tw+4); y=(i//cols)*(th+16)
    d.text((x+4,y+2),str(f),fill=(255,220,120)); s.paste(Image.open(f'{d0}/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+14))
s.save(out); print(s.size)
