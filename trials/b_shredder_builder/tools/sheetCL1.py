import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
KK='/home/user/workspace/scratch/keep/clip1/frame-%06d-preview-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=eval(open('/home/user/workspace/scratch/headCL1.txt').read())
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=466,262
fr=eval(sys.argv[1])
H=y+(ah+14)*2
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
for i,(f,lab) in enumerate(fr):
    r,c=divmod(i,3)
    im=Image.open(KK%f).convert('RGB').resize((aw,ah),Image.LANCZOS); o.paste(im,(c*aw,y+r*(ah+14))); h.tag(d,c*aw,y+r*(ah+14),'%d %s'%(f,lab))
assert W*H<=1150000,(W,H,W*H)
o.save('AU/sheetCL-1.png',optimize=True); print(W,H,round(W*H/1e6,3))
