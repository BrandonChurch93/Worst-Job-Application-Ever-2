import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from sheet76 import font
HH=62
T1='Tree /tmp/plate = join cb4be3a6 + my arena files (uncommitted) + the sky helper\'s item 8 patch (its local d8eea1ac: the carried ground past the page\'s lower edge).'
T2='Draft setting, 1920x1080, film only. Light state: the room still LIGHT (the scene change, lens row crack 7645 to 7699).'
def head(d, lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+10,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def ld(f,t): return Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')
def cnt(f):
    a=np.asarray(ld(f,'Pb')).astype(int); b=np.asarray(ld(f,'Pa')).astype(int); return int((np.abs(a-b).max(2)>0).sum())
C={f:cnt(f) for f in (7644,7664,7668,7672,7700)}; print(C)
fs=(7664,7668,7672); tw,th=540,304
S=Image.new('RGB',(3*tw,HH+2*th+20),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, PLATE LINES past the page\'s lower edge, sheet A of 3: whole frames, BEFORE (lines end on the page\'s edge, in air on the carried ground) over AFTER (each runs on as a tail).',T1,T2,f'MEASURED, before against after, px that differ at all: 7644: {C[7644]}; 7700: {C[7700]} (the Builder\'s guard: 0 at 7644 and before, 0 from 7700 on).'])
for i,f in enumerate(fs):
    S.paste(ld(f,'Pb').resize((tw,th),Image.LANCZOS),(i*tw,HH)); S.paste(ld(f,'Pa').resize((tw,th),Image.LANCZOS),(i*tw,HH+th))
    lab(d,i*tw,HH,f'{f} BEFORE'); lab(d,i*tw,HH+th,f'{f} AFTER')
    d.text((i*tw+4,HH+2*th+3),f'{f}: {C[f]} px differ, all on the two tails',font=font(10),fill=(255,220,150))
S.save('/tmp/c8s-arena-plateA.png',optimize=True); print(S.size,S.size[0]*S.size[1]/1e6)
w,h=540,320
S=Image.new('RGB',(2*w+8,HH+3*(h+4)),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, PLATE LINES, sheet B of 3: the two lines at REAL SIZE at the frame\'s foot, before beside after.','Tree /tmp/plate = join cb4be3a6 + my arena files (uncommitted) + the sky helper\'s item 8 patch (its local d8eea1ac).',T2,'7664: the crack\'s front is still racing, a hairline end as on the page. 7668: both run off the frame.'])
for i,(f,box,name) in enumerate(((7668,(0,760,540,1080),'left line'),(7668,(1380,760,1920,1080),'right line'),(7664,(1380,700,1920,1020),'right line'))):
    y=HH+i*(h+4)
    S.paste(ld(f,'Pb').crop(box),(0,y)); S.paste(ld(f,'Pa').crop(box),(w+8,y))
    lab(d,0,y,f'{f} BEFORE, {name}, real size, cut {box}'); lab(d,w+8,y,f'{f} AFTER, the same cut')
S.save('/tmp/c8s-arena-plateB.png',optimize=True); print(S.size,S.size[0]*S.size[1]/1e6)
fs=(7660,7664,7666,7668,7670,7672,7674); tw,th=472,266
S=Image.new('RGB',(4*tw,HH+2*th),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, PLATE LINES, sheet C of 3: the run in which the lines stand under the edge (the sky helper: 7664 to 7674), AFTER only, whole frames; 7660 is before the cracks reach the edge.',T1,T2,''])
for i,f in enumerate(fs):
    x=(i%4)*tw; y=HH+(i//4)*th
    S.paste(ld(f,'Pa').resize((tw,th),Image.LANCZOS),(x,y)); lab(d,x,y,f'{f} AFTER')
S.save('/tmp/c8s-arena-plateC.png',optimize=True); print(S.size,S.size[0]*S.size[1]/1e6)
