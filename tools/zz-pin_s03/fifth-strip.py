from PIL import Image, ImageDraw, ImageFont
import os, sys
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=ImageFont.truetype(B,22); fh=ImageFont.truetype(B,22)
names={386:'houseMouth',387:'houseSlam',390:'houseLeaf',396:'houseThump.1',404:'houseThump.2',412:'houseOut',416:'houseKick',430:'slingHazard',439:'wallTop',452:'try3Land',456:'click1',464:'bank.1'}
D='/tmp/d5on'; OUT='/home/user/workspace/out'
head=open('/tmp/lab5.txt').read().strip().split('\n')   # line 0: the row's line for (a); line 1: for (b)
def sheet(ns,W,H,cols,rowline,name,q,short=False):
    # the row's line, wrapped at ' | ' to the sheet's width
    lines=['']
    for part in rowline.split(' | '):
        t=(lines[-1]+' | '+part) if lines[-1] else part
        if fh.getlength(t)<=W*cols-12: lines[-1]=t
        else: lines.append(part)
    C=30; R=30*len(lines)+4; rows=-(-len(ns)//cols)
    sh=Image.new('RGB',(W*cols,(H+C+R)*rows)); d=ImageDraw.Draw(sh)
    for r in range(rows):
        for k,t in enumerate(lines): d.text((6,r*(H+C+R)+3+30*k),t,font=fh,fill=(255,220,120))
    for i,n in enumerate(ns):
        im=Image.open(f'{D}/f{n+3516:06d}.png').convert('RGB')
        if (W,H)!=im.size: im=im.resize((W,H),Image.LANCZOS)
        X,Y=(i%cols)*W,(i//cols)*(H+C+R)+R; sh.paste(im,(X,Y+C))
        t=(f'n {n}' if short else f'piece 3  n {n}')+(' '+names[n] if n in names else '')
        d.text((X+5,Y+2),t,font=f,fill=(255,255,255))
    o=f'{OUT}/{name}.jpg'; sh.save(o,quality=q,optimize=True); print(o,os.path.getsize(o),sh.size); return os.path.getsize(o)
if sys.argv[1]=='a':
    qa,qb=int(sys.argv[2]),int(sys.argv[3])
    s=sheet(list(range(385,417)),480,270,8,head[0],'piece3-fifth-draw-press-on-n385-416-every-frame-half',qa)
    s+=sheet([396,397,404,405,412,413],960,540,3,head[0],'piece3-fifth-draw-blows-n396-397-404-405-412-413-one-to-one',qb)
    print('TOTAL',s)
else:
    sheet(list(range(413,467)),384,216,9,head[1],'piece3-fifth-draw-press-on-n413-466-every-frame-small',int(sys.argv[2]),short=True)
