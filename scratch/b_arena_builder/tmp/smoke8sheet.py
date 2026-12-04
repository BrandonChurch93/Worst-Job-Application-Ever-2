from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
T='E26'; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers uncommitted (smoke draft 8, try 17). Join pictures: /tmp/pv15, clean cb4be3a6."
L3="Light state: the day back after the blast (the walk; WALK 10070 to PRESS 10370). Tier draft, drawn at 960."
for n,f in (('86a',10250),('86b',10310),('86d',10370)):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {n}: smoke on the ground, draft 8 (try 17), film frame {f} whole at 960: the join above, draft 8 below. SCRATCH.",L2[:150],L3])
    S.paste(Image.open(f'/tmp/p197-{f}-Jp.png').convert('RGB'),(0,HH)); S.paste(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB'),(0,HH+540))
    lab(d,0,HH,f"{f} JOIN cb4be3a6"); lab(d,0,HH+540,f"{f} SMOKE DRAFT 8 (try 17)")
    S.save(f'/tmp/c8s-arena-sheet{n}.png',optimize=True); print(n,S.size,round(S.size[0]*S.size[1]/1e6,3))
fr=(10140,10200,10260,10320)
S=Image.new('RGB',(1920,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
head(d,["ARENA sheet 86c: smoke on the ground, draft 8 (try 17), four frames of the walk at 480: the join above, draft 8 below. SCRATCH.",L2,L3])
for i,f in enumerate(fr):
    S.paste(Image.open(f'/tmp/p197-{f}-Jp.png').convert('RGB').resize((480,270),Image.LANCZOS),(i*480,HH)); S.paste(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB').resize((480,270),Image.LANCZOS),(i*480,HH+270))
    lab(d,i*480,HH,f"{f} JOIN"); lab(d,i*480,HH+270,f"{f} DRAFT 8")
S.save('/tmp/c8s-arena-sheet86c.png',optimize=True); print('86c',S.size,round(S.size[0]*S.size[1]/1e6,3))
