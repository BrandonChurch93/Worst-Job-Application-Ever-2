# usage: smoke41sheet.py TAG NUM TRY : two ribbons east of the button: 10250, 10310, 10370 whole at 960; each plume cut at real size with the join beside; the drift on four frames ten apart
from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
T,NUM,TRY=sys.argv[1:4]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers, uncommitted. Light: the day back after the blast. Draft, 960."
L3="Roots NE (830, 334), 79 px east of the housing box; SE (850, 470), 111 px east. Stage d80: hold, calm, cap, lets, out."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
def save(S,n):
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}a: SMOKE OF THE WALK, TRY {TRY} (two ribbons). 10250 (above), 10310 (below), whole at 960, no join. SCRATCH ONLY.",L2,L3])
S.paste(im(10250,T),(0,HH)); S.paste(im(10310,T),(0,HH+540)); lab(d,0,HH,"10250 try "+TRY); lab(d,0,HH+540,"10310 try "+TRY); save(S,'a')
cn=(760,110,960,360); cs=(780,250,960,500)
S=Image.new('RGB',(960,HH+540+250),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}b: TRY {TRY}, 10370 whole at 960 (above). Below: EACH PLUME AT REAL SIZE on 10250, the join to its left. SCRATCH ONLY.",L2,"Lower left pair: north east plume (x 760 to 960, y 110 to 360). Right pair: south east plume (x 780 to 960, y 250 to 500)."])
S.paste(im(10370,T),(0,HH)); lab(d,0,HH,"10370 try "+TRY)
x=0
for c in (cn,cs):
    for TT in ('Jp',T):
        S.paste(im(10250,TT).crop(c),(x,HH+540)); lab(d,x,HH+540,f"10250 {'join' if TT=='Jp' else 'try '+TRY}"); x+=c[2]-c[0]
    x+=40
save(S,'b')
import os
if all(os.path.exists(f'/tmp/p197-{f}-{T}.png') for f in (10260,10270,10280)):
    ce=(760,90,960,500)
    S=Image.new('RGB',(6*200,HH+410),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}c: TRY {TRY}, THE DRIFT on 10250, 10260, 10270, 10280: both plumes at real size (x 760 to 960, y 90 to 500). Right pair: 10370, join and try. SCRATCH ONLY.",L2,L3])
    for i,f in enumerate((10250,10260,10270,10280)):
        S.paste(im(f,T).crop(ce),(i*200,HH)); lab(d,i*200,HH,str(f))
    S.paste(im(10370,'Jp').crop(ce),(800,HH)); lab(d,800,HH,"10370 join"); S.paste(im(10370,T).crop(ce),(1000,HH)); lab(d,1000,HH,"10370 try "+TRY)
    save(S,'c')
# the Builder's sheet: 10250, 10310, 10370 beside the join, real size at 960, cut x 580 to 960, y 70 to 530
cb=(580,70,960,530)
S=Image.new('RGB',(760,HH+3*460),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}d: SMOKE TRY {TRY} BESIDE THE JOIN, 10250, 10310, 10370. SCRATCH ONLY.","Left: join cb4be3a6 (tree /tmp/pv15). Right: tree /tmp/smk = join + afterblast.ts, uncommitted.","Day back after the blast. Real size at 960, cut x 580 to 960, y 70 to 530 (whole pairs: 3.1 MP)."])
for r,f in enumerate((10250,10310,10370)):
    S.paste(im(f,'Jp').crop(cb),(0,HH+r*460)); lab(d,0,HH+r*460,f"{f} join"); S.paste(im(f,T).crop(cb),(380,HH+r*460)); lab(d,380,HH+r*460,f"{f} try {TRY}")
save(S,'d')
# the early frames
import numpy as np
def cutsheet(n,fs,ce,lt,note):
    if not all(os.path.exists(f'/tmp/p197-{f}-{t}.png') for f in fs for t in (T,'Jp')): return
    w=ce[2]-ce[0]; h=ce[3]-ce[1]
    S=Image.new('RGB',(2*w,HH+len(fs)*h),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: SMOKE TRY {TRY}, EARLY FRAMES {', '.join(map(str,fs))}: join (left), try {TRY} (right). SCRATCH ONLY.","Left: join cb4be3a6 (tree /tmp/pv15). Right: tree /tmp/smk = join + afterblast.ts at stage d80, uncommitted. Draft, 960.",f"Real size, cut x {ce[0]} to {ce[2]}, y {ce[1]} to {ce[3]}. Light: {lt} {note}"])
    for r,f in enumerate(fs):
        S.paste(im(f,'Jp').crop(ce),(0,HH+r*h)); lab(d,0,HH+r*h,f"{f} join"); S.paste(im(f,T).crop(ce),(w,HH+r*h)); lab(d,w,HH+r*h,f"{f} try {TRY}")
    save(S,n)
cutsheet('e',(10069,10140,10200),(480,0,960,360),"10069 the dark room; then the day coming back.","")
cutsheet('f',(10092,10104),(200,60,680,480),"the day coming back; another lens.","West part.")
cutsheet('g',(10092,10104),(480,120,960,480),"the day coming back; another lens.","East part.")
