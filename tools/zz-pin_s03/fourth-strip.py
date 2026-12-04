from PIL import Image, ImageDraw, ImageFont
import os
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
names={386:'houseMouth',387:'houseSlam',390:'houseLeaf',396:'houseThump.1',404:'houseThump.2',412:'houseOut',416:'houseKick'}
ns=list(range(385,417)); W,H=480,270
C=22; sh=Image.new('RGB',(W*8,(H+C)*4)); d=ImageDraw.Draw(sh)
for i,n in enumerate(ns):
    im=Image.open(f'/tmp/d4on/f{n+3516:06d}.png').convert('RGB').resize((W,H),Image.LANCZOS)
    X,Y=(i%8)*W,(i//8)*(H+C); sh.paste(im,(X,Y+C)); t=f'piece 3  n {n}'+(' '+names[n] if n in names else '')
    d.text((X+5,Y+2),t,font=f,fill=(255,255,255))
o='/home/user/workspace/out/piece3-fourth-draw-press-on-n385-416-every-frame-half.jpg'; sh.save(o,quality=78,optimize=True); print(o,os.path.getsize(o))
sh=Image.new('RGB',(960*3,540+C)); d=ImageDraw.Draw(sh)
for i,n in enumerate((396,404,412)):
    sh.paste(Image.open(f'/tmp/d4on/f{n+3516:06d}.png').convert('RGB'),(i*960,C)); t=f'piece 3  n {n} {names[n]}  one to one'
    d.text((i*960+5,2),t,font=f,fill=(255,255,255))
o='/home/user/workspace/out/piece3-fourth-draw-thumps-n396-404-412-one-to-one.jpg'; sh.save(o,quality=86,optimize=True); print(o,os.path.getsize(o))
