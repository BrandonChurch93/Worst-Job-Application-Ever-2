# The kept floor with the film's lengths ON: the two boxes at twice their size, join (lengths off) beside the patched tree lengths on beside the unpatched tip lengths on.
import sys
from PIL import Image, ImageDraw
import numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
P=lambda f,t: f'/tmp/p197-{f}-{t}.png'
L=lambda f,t: Image.open(P(f,t)).convert('RGB')
A=lambda f,t: np.asarray(L(f,t)).astype(int)
B={'button':(566,344,752,418),'words':(545,76,780,120)}
def cnt(a,b,n):
    x0,y0,x1,y1=B[n]; d=np.abs(a-b).max(axis=2)[y0:y1+1,x0:x1+1]
    return f"{int((d>0).sum())} px, {int((d>8).sum())} over 8 levels, largest {int(d.max())}"
pairs=((10250,13534),(10310,13594),(10370,13654))
lines=['83a THE FLOOR KEPT UNDER SUBMIT AND ITS WORDS WITH THE FILM\'S LENGTHS ON (fightLong, verifyRest, powerUp, vacuumCut; the wiring helper\'s numbers). Drawn at 960, tier draft. Day. Cuts at twice their size.',
 'LEFT: clean join cb4be3a6 (/tmp/pv15), lengths OFF, frame 10250 (it has no lengths to turn on).',
 'MIDDLE: /tmp/fgt = 7b4c3150 + the arena\'s seen-pools patch + the wreck helper\'s boxes patch, uncommitted, lengths ON, frame 13534 (the same moment).',
 'RIGHT: 7b4c3150 alone, lengths ON, frame 13534. Yellow frames: the wiring helper\'s two boxes (button x 566 to 752, y 344 to 418; words x 545 to 780, y 76 to 120).',
 'MEASURED, lengths ON against the join lengths OFF at the same moment (0 px cannot be had: on the tip alone lengths on against lengths off already differ in about 12,265 px of the button box by at most 6 to 12 levels, the wiring helper\'s count):']
for off,on in pairs:
    j=A(off,'Jp'); k=A(on,'K6on'); n=A(on,'N7on')
    lines.append(f"{on} (= {off}): PATCHED button {cnt(k,j,'button')}; words {cnt(k,j,'words')}.")
    lines.append(f"                  TIP ALONE button {cnt(n,j,'button')}; words {cnt(n,j,'words')}.")
lines.append('Lengths OFF, patched against the join (sheet 82a): button 0 px on all three; words 200, 213, 204 px, largest 6, none over 8.')
lines.append('THE GATE AS RULED 4:33 AM MT (the tree WITH the patch against the SAME tree WITHOUT it, both lengths ON), MEASURED:')
for off,on in pairs:
    m=A(on,'M9on'); n=A(on,'N7on'); k=A(on,'K6on')
    lines.append(f"{on}: THE ARENA'S PATCH ALONE against the tip: button {cnt(m,n,'button')}; words {cnt(m,n,'words')} (the break over the words taken out, see RIGHT against MIDDLE).")
    lines.append(f"            the wreck helper's patch on top of it: button {cnt(k,m,'button')}; words {cnt(k,m,'words')}.")

cuts=(('words',(525,62,800,134)),('button',(546,330,772,432)))
z=2; cw=max(c[2]-c[0] for _,c in cuts)*z; H=16+14*len(lines)
tot=sum((c[3]-c[1])*z+22 for _,c in cuts)
S=Image.new('RGB',(3*cw+12,H+tot),(16,16,18)); d=ImageDraw.Draw(S)
for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(11),fill=(240,240,240) if i<5 or 'GATE' in t else (255,220,150))
y=H
for n,c in cuts:
    for i,(f,t,lab) in enumerate(((10250,'Jp','JOIN cb4be3a6, lengths off, 10250'),(13534,'K6on','7b4c3150 + both patches, lengths ON, 13534'),(13534,'N7on','7b4c3150 alone, lengths ON, 13534'))):
        im=L(f,t).crop(c).resize(((c[2]-c[0])*z,(c[3]-c[1])*z),Image.LANCZOS); x=i*(cw+6)
        S.paste(im,(x,y+20)); d.text((x+4,y+4),f'{n} box: {lab}',font=font(11),fill=(255,220,150))
        b=B[n]; d.rectangle((x+(b[0]-c[0])*z,y+20+(b[1]-c[1])*z,x+(b[2]+1-c[0])*z,y+20+(b[3]+1-c[1])*z),outline=(255,230,0))
    y+=(c[3]-c[1])*z+22
S.save('/tmp/c8s-arena-sheet83a.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,3)); print('\n'.join(lines))
