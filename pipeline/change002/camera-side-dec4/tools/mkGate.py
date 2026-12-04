from PIL import Image, ImageDraw, ImageFont
import json, sys
sys.path.insert(0,'/tmp/k1')
from hbox2 import box
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
TW,TH=345,194; W=TW*4; CH=250
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. The landing and the rise of round two through the two lens patches. Draft tier, 960x540 frames."),
(F,"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4; shots.ts = wiring's file (md5 8cb12ad3) + the fight table."),
(F,"Counts on every tile: the fight's OWN frame, my played frame (own + 566), wiring's played frame (own - 391). Nothing hidden, nothing drawn on the frames."),
(F,"Row 1, patch (2): shot A9 IN as 4d6cd530 holds it (chain c187, 22:55Z). Rows 2 and 3, patch (1): A9 OUT, row fight-A3 MENDED, lens only (chains c188, c189, 23:02Z to 23:10Z)."),
(F,"Row 3: the same four frames of patch (1), cut at real size (1 px of the 960 frame = 1 px here) around him.")]
fr=[9063,9065,9080,9088]
HH=6+len(head)*16+2
im=Image.new('RGB',(W,HH+2*(16+TH)+16+CH+2),(18,18,18)); d=ImageDraw.Draw(im); y=5
for f,t in head:
    assert d.textlength(t,font=f)<W-10,(t,d.textlength(t,font=f)); d.text((5,y),t,font=f,fill=(240,240,240)); y+=16
def src(row,own):
    p=own+566
    if row==0: return f'sd1051/none-f{p:06d}.png'
    return (f'sd1053/none-f{p:06d}.png' if own in (9063,9065,9088) else f'sd1054/none-f{p:06d}.png')
yy=HH
for r in range(2):
    for i,own in enumerate(fr):
        t=f"({2 if r==0 else 1}) {'A9 in' if r==0 else 'A3 mended'}: own {own}, mine {own+566}, wiring {own-391}"
        d.text((i*TW+4,yy+1),t,font=S,fill=(255,220,120)); im.paste(Image.open(src(r,own)).convert('RGB').resize((TW,TH),Image.LANCZOS),(i*TW,yy+16))
    yy+=16+TH
for i,own in enumerate(fr):
    a=src(1,own); b=box(a); cx=(b['x0']+b['x1'])//2; cy=(b['y0']+b['y1'])//2
    x0=max(0,min(960-TW,cx-TW//2)); y0=max(0,min(540-CH,cy-CH//2))
    d.text((i*TW+4,yy+1),f"(1) own {own}, mine {own+566}: real size from x {x0}, y {y0}",font=S,fill=(255,220,120))
    im.paste(Image.open(a).convert('RGB').crop((x0,y0,x0+TW-2,y0+CH)),(i*TW,yy+16))
im.save('camera-landing-two-patches-9063-9088.png'); print(im.size, im.size[0]*im.size[1]/1e6)
