import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LB=21
C=sys.argv[1]; T=sys.argv[2]
def pv(f): return Image.open('AV/p0/frame-%06d-preview-draft.png'%f).convert('RGB')
W=960
hl=h.headlines([('PP-1. THE PRINT ON THE PAPER AND HIS HANDS ON IT, the paper tug, AS IT IS NOW: nothing new built. A trial tree, film only, in no film. Draft tier, %s MT, Dec 4, 2026. Join 940b6514, trial state of patch commits a4d45c3e and %s.'%(T,C),WH),
 ('WORST OPEN FAULT: once the paper has gone further in (2624 to 2656) the heading is gone and only faint rules are left on a short dented sheet; 2616 is a smear. The print is the resume\'s own heading and grey rules; no new word, sign or number.',OR)],W,FS)
y0=len(hl)*LH+6
H=y0+LB+540+LB+300+LB+135
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(x,y,t,w):
    assert d.textlength(t,font=h.F(16))<=w-6,(t,d.textlength(t,font=h.F(16)),w)
    d.text((x+3,y+1),t,font=h.F(16),fill=h.TAG)
y=y0
lab(0,y,'2600, the whole frame at 960, one to one: both hands on the sheet',960); o.paste(pv(2600),(0,y+LB)); y+=540+LB
lab(0,y,'2600, the paper TRIPLED',960); o.paste(pv(2600).crop((220,150,540,250)).resize((960,300),Image.LANCZOS),(0,y+LB)); y+=300+LB
for i,(f,l) in enumerate(((2576,'at 240'),(2616,'at 240, a smear'),(2632,'at 240'),(2656,'at 240'))):
    lab(i*240,y,'%d %s'%(f,l),240); o.paste(pv(f).resize((240,135),Image.LANCZOS),(i*240,y+LB))
assert W*H<=1150000,(W,H)
o.save('AV/sheetPP-1.png',optimize=True); print('PP-1',W,H,round(W*H/1e6,3))
