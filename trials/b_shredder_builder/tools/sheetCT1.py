import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LB=21
C=sys.argv[1]; T=sys.argv[2]
def hd(f): return Image.open('AV/t0/frame-%06d-hd-draft.png'%f).convert('RGB')
def pv(f): return Image.open('AV/t0/frame-%06d-preview-draft.png'%f).convert('RGB')
W=960
hl=h.headlines([('CT-1. THE CUT TOP UNDER THE COVER, played 2816 to 2818 (2900 to 2902 in the committed order), AS IT IS NOW: nothing mended. A trial tree, film only, in no film. Draft tier, %s MT, Dec 4, 2026. Join 940b6514, trial state of patch commits a4d45c3e and 04de315d.'%(T,C) if False else 'CT-1. THE CUT TOP UNDER THE COVER, played 2816 to 2818 (2900 to 2902 in the committed order), AS IT IS NOW: nothing mended. A trial tree, film only, in no film. Draft tier, %s MT, Dec 4, 2026. Join 940b6514, trial state of patch commits a4d45c3e and %s.'%(T,C),WH),
 ('WORST OPEN FAULT: the tops of his strips are lit and cut flat, but they stand ON the edge of the cover\'s shade with no clear tray between, so one cannot see whether they end there or run on under the cover. Not mended. A sheet of the state only, no with and without yet.',OR)],W,FS)
y0=len(hl)*LH+6
H=y0+LB+150+LB+200
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(x,y,t,w):
    assert d.textlength(t,font=h.F(16))<=w-6,(t,d.textlength(t,font=h.F(16)),w)
    d.text((x+3,y+1),t,font=h.F(16),fill=h.TAG)
y=y0; cut=(260,270,500,420); tr=(330,300,410,350)
for i,f in enumerate((2816,2817,2818)):
    lab(i*240,y,'%d, a cut at 960'%f,240); o.paste(pv(f).crop(cut),(i*240,y+LB))
lab(720,y,'2816 TRIPLED',240); o.paste(pv(2816).crop(tr).resize((240,150),Image.LANCZOS),(720,y+LB))
y+=150+LB; c2=(600,520,920,720)
for i,f in enumerate((2816,2817,2818)):
    lab(i*320,y,'%d, a cut at 1,920'%f,320); o.paste(hd(f).crop(c2),(i*320,y+LB))
assert W*H<=1150000
o.save('AV/sheetCT-1.png',optimize=True); print('CT-1',W,H,round(W*H/1e6,3))
