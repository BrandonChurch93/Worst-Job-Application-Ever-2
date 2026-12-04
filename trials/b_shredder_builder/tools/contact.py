import sys
from PIL import Image, ImageDraw
# usage: contact.py out.png cols tilew frames...
out=sys.argv[1]; cols=int(sys.argv[2]); tw=int(sys.argv[3]); fr=[int(x) for x in sys.argv[4:]]
th=tw*9//16; rows=(len(fr)+cols-1)//cols
o=Image.new('RGB',(cols*tw,rows*th))
d=ImageDraw.Draw(o)
for i,f in enumerate(fr):
    im=Image.open('/home/user/workspace/wjae/out/work/seq/frame-%06d-hd-draft.png'%f).convert('RGB').resize((tw,th),Image.LANCZOS)
    o.paste(im,((i%cols)*tw,(i//cols)*th)); d.rectangle(((i%cols)*tw,(i//cols)*th,(i%cols)*tw+34,(i//cols)*th+12),fill=(0,0,0)); d.text(((i%cols)*tw+2,(i//cols)*th),str(f),fill=(255,220,120))
o.save(out)
