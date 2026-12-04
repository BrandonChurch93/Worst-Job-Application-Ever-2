import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from sheet76 import font
T1='Tree /tmp/plate = join cb4be3a6 + my arena files (uncommitted) + the sky helper\'s item 8 patch (its local d8eea1ac: the carried ground past the page\'s lower edge).'
T2='Draft setting, 1920x1080, film only. Light state: the room still LIGHT (the scene change, lens row crack 7645 to 7699). Fourth draft of the tails (Pf).'
def head(d, lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+10,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(11),fill=(255,220,150))
def ld(f,t): return Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')
def cnt(f,a='Pb',b='Pf'):
    x=np.asarray(ld(f,a)).astype(int); y=np.asarray(ld(f,b)).astype(int); return int((np.abs(x-y).max(2)>0).sum())
G={f:cnt(f) for f in (7644,7700)}; print('guard px',G)
guard=f'MEASURED guard, before the tails (Pb) against this draft (Pf), px that differ at all: 7644: {G[7644]}, 7700: {G[7700]}.'
box=(0,780,1920,1080); tw,th=640,100
def strips(name, frames, title):
    HH=76; cols=2; rows=(len(frames)+1)//2
    S=Image.new('RGB',(cols*tw+6,HH+rows*(th+20)),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[title,T1,T2,'Each strip: the frame\'s lower 300 rows (cut (0,780,1920,1080)), shrunk to 640 wide, as the critic asked at 05:39Z.',guard])
    for i,f in enumerate(frames):
        x=(i%cols)*(tw+6); y=HH+(i//cols)*(th+20)
        S.paste(ld(f,'Pf').crop(box).resize((tw,th),Image.LANCZOS),(x,y+18))
        d.text((x+4,y+3),f'{f}',font=font(11),fill=(255,220,150))
    S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
strips('/tmp/c8s-arena-plateD.png',list(range(7663,7671)),'ARENA, PLATE LINES, sheet D: strips of the frame\'s foot, every frame 7663 to 7670.')
strips('/tmp/c8s-arena-plateE.png',list(range(7671,7677))+[7690],'ARENA, PLATE LINES, sheet E: strips of the frame\'s foot, every frame 7671 to 7676, and 7690.')
# ask (a): the left tail at real size by the frame's edge
HH=118; w,h=420,180; fs=(7668,7670,7672,7674)
S=Image.new('RGB',(2*w+8,HH+len(fs)*(h+4)),(16,16,18)); d=ImageDraw.Draw(S)
head(d,['ARENA, PLATE LINES, sheet F: the LEFT tail at REAL SIZE by the frame\'s edge, cut (0,900,420,1080).',
 'First draft (as taken at 05:39Z) beside this draft. Tree /tmp/plate = join cb4be3a6 + my arena files',
 '(uncommitted) + the sky helper\'s item 8 patch (its local d8eea1ac). Draft setting, film only.',
 'Light state: the room still LIGHT (lens row crack 7645 to 7699).',
 'Ask (a): "the left tail keeps its darkness and width to the frame\'s edge on 7668 to 7674".',
 'Cause MEASURED by two test draws: the lens\'s blur on a line under 2 px wide, not the height over the',
 'carried ground. Mend: the tail grows 40 percent wider over its first 120 px past the edge',
 '(CRACK_TAIL.swell) and its pieces now share one side step at each point (no notch at a bend).'])
for i,f in enumerate(fs):
    y=HH+i*(h+4)
    S.paste(ld(f,'Pa').crop((0,900,420,1080)),(0,y)); S.paste(ld(f,'Pf').crop((0,900,420,1080)),(w+8,y))
    lab(d,0,y,f'{f} FIRST DRAFT (as taken at 05:39Z)'); lab(d,w+8,y,f'{f} THIS DRAFT')
S.save('/tmp/c8s-arena-plateF.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,2))
