import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
from sheet76 import font
import barmeasure as bm
NEW=sys.argv[1] if len(sys.argv)>1 else 'Lf'
ZNEW=sys.argv[2] if len(sys.argv)>2 else 'z -22'
def head(d, lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+10,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(11),fill=(255,220,150))
def ld(f,t): return Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')
T1='Tree /tmp/lamp = join cb4be3a6 + my arena files (uncommitted) + the camera helper\'s two way A patches (lying lens, end az -30).'
T2='Draft setting, 1920x1080, room DARK, film only.'
# E: the foot plate's lit bar
HH=118; w,h=400,240; fs=(8475,8497,8515); tags=(('Lb','BEFORE (lamp z 9)'),('La','FIRST MEND (z -12, taken 05:39Z)'),(NEW,f'THIS MEND ({ZNEW})'))
S=Image.new('RGB',(3*w+16,HH+len(fs)*(h+34)),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, LAMP, sheet E: the foot plate\'s lit bar at REAL SIZE (the critic 05:39Z: "the foot plate\'s lit bar no brighter than before the mend").',T1,T2,
 f'One number moved again: LAVA.bounce.z -12 to {ZNEW.split()[-1]} (the lamp deeper in the channel, {ZNEW.split()[-1]} of the seam\'s 24 px). Power unchanged.',
 'Under each, MEASURED: the lit bar = warm px over level 150 inside a hand-set four-corner piece laid on the plate\'s side:',
 'how many, their mean level, their brightest 1 percent, their summed level in thousands.',
 'What I see: before, a thin bright line; first mend, a wider band; this mend, a thin line again, low on the side.',
 'Said plainly: this mend has fewer lit px and less summed light than before on all three; its brightest 1 percent is 4 to 7 levels OVER before.'])
for i,f in enumerate(fs):
    y=HH+i*(h+34)
    for j,(t,name) in enumerate(tags):
        x=j*(w+8); S.paste(ld(f,t).crop(bm.BOX[f]),(x,y)); lab(d,x,y,f'{f} {name}')
        r=bm.measure(f,t)
        d.text((x+4,y+h+2),f"lit bar {r['lit_px']} px, mean {r['mean']}, brightest 1 percent {r['p99']}",font=font(10),fill=(255,220,150))
        d.text((x+4,y+h+16),f"summed {r['light']} thousand   (cut {bm.BOX[f]})",font=font(10),fill=(255,220,150))
        print(f,t,r)
S.save('/tmp/c8s-arena-lampE.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,2))
# G: the whole lie with this mend
def pool(f):
    try: a=np.asarray(ld(f,'Lb')).astype(int)
    except Exception: return None
    b=np.asarray(ld(f,NEW)).astype(int); drop=a.sum(2)/3-b.sum(2)/3; m=drop>40
    L,n=ndimage.label(m)
    if n==0: return (0,0,0)
    sz=ndimage.sum(m,L,range(1,n+1)); big=L==(1+int(np.argmax(sz)))
    return (int(big.sum()),int((a.sum(2)/3)[big].max()),int((b.sum(2)/3)[big].max()))
fs=(8330,8400,8437,8452,8475,8497,8515,8560,8620,8680); tw,th=384,216; HH=76
S=Image.new('RGB',(5*tw,HH+2*(th+30)),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f'ARENA, LAMP, sheet G: the whole lie 8317 to 8682 with THIS MEND ({ZNEW}), whole frames. Lenses: lies (to 8357), lies-near (to CUE.HOLD), beaten (from CUE.HOLD).',T1,T2,
 'Under each where a BEFORE frame exists (lamp z 9), MEASURED: the largest piece of floor that lost more than 40 levels (the old pool), and its brightest level before and now.',
 'No BEFORE frame was drawn for 8330, 8400 and 8680. Seen by me whole at this size, and at real size round the plate on 8475, 8497, 8515: no pool and no core on the floor.'])
for i,f in enumerate(fs):
    x=(i%5)*tw; y=HH+(i//5)*(th+30)
    S.paste(ld(f,NEW).resize((tw,th),Image.LANCZOS),(x,y)); lab(d,x,y,f'{f} THIS MEND')
    r=pool(f); print(f,r)
    d.text((x+4,y+th+2),('no BEFORE frame' if r is None else f'old pool {r[0]} px: brightest {r[1]} to {r[2]}'),font=font(10),fill=(255,220,150))
S.save('/tmp/c8s-arena-lampG.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,2))
