import sys
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from sheet76 import font
tag=sys.argv[1]; draft=sys.argv[2]; out='/tmp/c8s-arena-sheet80a.png'
A=Image.open(f'/tmp/p197-10250-{tag}.png').convert('RGB'); R=Image.open('/home/user/workspace/wjae/references/approved-002/finish-button-left.png').convert('RGB').resize((960,540),Image.LANCZOS)
J=Image.open('/tmp/p197-10250-Jp.png').convert('RGB')
a=np.asarray(A).astype(int); j=np.asarray(J).astype(int); d=np.abs(a-j).max(axis=2)
bb=d[344:419,566:753]; wb=d[76:121,545:781]
L=[f'80a THE SEAMS BY DAY AFTER THE BLAST, draft {draft}, SCRATCH, film only, nothing committed. Frame 10250 whole at 960 (the walk).',
 'Light state: day (room light 0). Above: the draft. Below: the approved picture at 960.',
 'Tree /tmp/smk = join cb4be3a6 + my smoke in work (not for judgment here) + this draft (lava/index.ts, lava/under.ts), uncommitted.',
 'The river patch is NOT in it. Asked: narrower; melt below the lip; brightest along its middle, dark crust at its edges; hottest by the',
 'blast\'s path and where the boss fell.',
 f'MEASURED at 960 against the clean join cb4be3a6 (/tmp/pv15), the wiring helper\'s boxes: button box {int((bb>0).sum())} px differ (largest {int(bb.max())});',
 f'words box {int((wb>0).sum())} px differ (largest {int(wb.max())} level). Whole frame: {int((d>0).sum())} px differ.']
HH=14*len(L)+8
S=Image.new('RGB',(960,HH+1080),(16,16,18)); D=ImageDraw.Draw(S)
for i,t in enumerate(L):
    assert D.textlength(t,font=font(12))<950,(i,D.textlength(t,font=font(12)))
    D.text((6,4+14*i),t,font=font(12),fill=(240,240,240))
S.paste(A,(0,HH)); S.paste(R,(0,HH+540))
for y,t in ((HH,f'10250 DRAFT {draft} of the day seams, tree /tmp/smk, day'),(HH+540,'APPROVED PICTURE references/approved-002/finish-button-left.png, at 960')):
    D.rectangle((0,y,D.textlength(t,font=font(11))+10,y+18),fill=(0,0,0)); D.text((4,y+2),t,font=font(11),fill=(255,220,150))
S.save(out,optimize=True); print(out,S.size,round(S.size[0]*S.size[1]/1e6,3))
