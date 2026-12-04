import sys
from PIL import Image, ImageDraw
d=sys.argv[1]; owns=[int(x) for x in sys.argv[2].split(',')]; out=sys.argv[3]; cols=int(sys.argv[4]) if len(sys.argv)>4 else 3
tw=1380//cols; th=tw*540//960
rows=(len(owns)+cols-1)//cols
im=Image.new('RGB',(tw*cols,rows*(th+12)))
dr=ImageDraw.Draw(im)
for i,o in enumerate(owns):
    a=Image.open(f'/tmp/k1/{d}/none-f{o+566:06d}.png').convert('RGB').resize((tw,th))
    im.paste(a,((i%cols)*tw,(i//cols)*(th+12)+12)); dr.text(((i%cols)*tw+3,(i//cols)*(th+12)),f'own {o}',fill=(255,255,0))
im.save(out)
