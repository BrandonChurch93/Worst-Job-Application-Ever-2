import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
from sheet76 import font
HH=62
TREE='Tree /tmp/lamp = join cb4be3a6 + my arena files (uncommitted) + the camera helper\'s two way A patches (lying lens, end az -30). Draft setting, 1920x1080, room DARK. Film only.'
def head(d, lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+10,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def ld(f,t): return Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')
def pool(f):
    a=np.asarray(ld(f,'Lb')).astype(int); b=np.asarray(ld(f,'La')).astype(int)
    la=a.sum(2)/3; lb_=b.sum(2)/3; drop=la-lb_
    m=drop>40
    L,n=ndimage.label(m)
    if n==0: return None
    sz=ndimage.sum(m,L,range(1,n+1)); big=L==(1+int(np.argmax(sz)))
    ys,xs=np.nonzero(big)
    cy,cx=int(ys.mean()),int(xs.mean())
    return dict(frame=f,px=int(big.sum()),box=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())),mid=(cx,cy),before_max=int(la[big].max()),after_max_same_px=int(lb_[big].max()),before_mean=round(float(la[big].mean()),1),after_mean=round(float(lb_[big].mean()),1),most_drop=int(drop.max()))
R={f:pool(f) for f in (8437,8452,8475,8497,8515)}
for f in R: print(R[f])
# A: three frames whole, before over after
fs=(8437,8475,8515); tw,th=540,304
S=Image.new('RGB',(3*tw,HH+2*th+34),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, LAMP POOL, sheet A of 4: the three frames the Builder ordered, whole. BEFORE (lamp 9 px over the floor) over AFTER (lamp sunk 12 px into the channel: LAVA.bounce.z 9 to -12, one number).',TREE,'Under each: the floor px that lost more than 40 levels (the pool), their brightest and mean level before and after, on the same px. MEASURED on the 1920 frames.','The pool lay on the floor right of the pillar\'s foot. Sheets B and C show its place at real size.'])
for i,f in enumerate(fs):
    S.paste(ld(f,'Lb').resize((tw,th),Image.LANCZOS),(i*tw,HH)); S.paste(ld(f,'La').resize((tw,th),Image.LANCZOS),(i*tw,HH+th))
    lab(d,i*tw,HH,f'{f} BEFORE'); lab(d,i*tw,HH+th,f'{f} AFTER')
    r=R[f]
    d.text((i*tw+4,HH+2*th+2),f"{f}: pool {r['px']} px, middle {r['mid']}",font=font(10),fill=(255,220,150))
    d.text((i*tw+4,HH+2*th+16),f"brightest {r['before_max']} to {r['after_max_same_px']}, mean {r['before_mean']} to {r['after_mean']}",font=font(10),fill=(255,220,150))
S.save('/tmp/c8s-arena-lampA.png',optimize=True); print(S.size,S.size[0]*S.size[1]/1e6)
# B, C: real size cuts
def cut(name, lines, frames, w=540,h=470):
    S=Image.new('RGB',(2*w+8,HH+len(frames)*(h+4)),(16,16,18)); d=ImageDraw.Draw(S); head(d,lines)
    for i,f in enumerate(frames):
        cx,cy=R[f]['mid']; x0=max(0,min(1920-w,cx-w//2)); y0=max(0,min(1080-h,cy-h//2)); box=(x0,y0,x0+w,y0+h)
        y=HH+i*(h+4)
        S.paste(ld(f,'Lb').crop(box),(0,y)); S.paste(ld(f,'La').crop(box),(w+8,y))
        lab(d,0,y,f'{f} BEFORE, real size, cut {box}'); lab(d,w+8,y,f'{f} AFTER, the same cut')
    S.save(name,optimize=True); print(name,S.size,S.size[0]*S.size[1]/1e6)
T1='Tree /tmp/lamp = join cb4be3a6 + my arena files (uncommitted) + the camera helper\'s two way A patches (lying lens, end az -30).'
T2='Draft setting, 1920x1080, room DARK, film only. Each cut is centred on the middle of the px that lost more than 40 levels.'
cut('/tmp/c8s-arena-lampB.png',['ARENA, LAMP POOL, sheet B of 4: the pool\'s place at REAL SIZE, before beside after. 8437 and 8515.',T1,T2,'What stays after: the channel\'s own glow, the lit side of the foot plate, the pillar\'s warm side. No lamp on the floor.'],(8437,8515))
cut('/tmp/c8s-arena-lampC.png',['ARENA, LAMP POOL, sheet C of 4: the same at REAL SIZE for 8475 and 8497 (the Builder: "brightest at 8497 to 8515").',T1,T2,'The pale wedge with straight edges low on the floor is another lamp\'s light past the pillar\'s shadow, in both; not this lamp.'],(8475,8497))
# D: the rest of the lie, after only
fs=(8330,8400,8452,8497,8560,8620,8680); tw,th=472,266
S=Image.new('RGB',(4*tw,HH+2*th),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, LAMP POOL, sheet D of 4: the whole lie 8317 to 8682, AFTER only, whole frames. Lenses: lies (to 8357), lies-near (to CUE.HOLD), beaten (from CUE.HOLD).',TREE,'Seen by me at real size: no round pool on the floor in any of the seven. In the beaten lens (8560 on) there was none before either; there the mend takes a faint warm tint off the pillar\'s face (at most 43 levels).',''])
for i,f in enumerate(fs):
    x=(i%4)*tw; y=HH+(i//4)*th
    S.paste(ld(f,'La').resize((tw,th),Image.LANCZOS),(x,y)); lab(d,x,y,f'{f} AFTER')
S.save('/tmp/c8s-arena-lampD.png',optimize=True); print(S.size,S.size[0]*S.size[1]/1e6)
