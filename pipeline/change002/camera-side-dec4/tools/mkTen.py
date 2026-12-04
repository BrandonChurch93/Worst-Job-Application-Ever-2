from PIL import Image, ImageDraw, ImageFont
import sys
sys.path.insert(0,'/tmp/k1')
from hbox2 import box
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
TW,TH=345,194; W=TW*4
head=[(B,"DARK ROOM. DRAFT, LOCAL f26cd09d's row on a scratch tree, not pushed. Patch (1): row fight-A3, own 9033 until 9091, the ten further frames."),
(F,"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4; shots.ts = wiring's file (md5 8cb12ad3) + the fight table."),
(F,"Counts on every tile: the fight's OWN frame, my played frame (own + 566), wiring's played frame (own - 391). Draft tier, 960x540. Nothing hidden, nothing drawn on the frames."),
(F,"Room on each tile: his box by mask at 960, px to the left, top and bottom edge (MEASURED). Chains c188, c189, 23:02Z to 23:10Z. Shot A9 OUT. One eased move, lens only."),
(F,"Last two tiles: own 9033 and 9076 cut at real size (1 px of the 960 frame = 1 px here), the two frames with the least room.")]
fr=[9033,9039,9049,9053,9057,9062,9066,9076,9083,9090]
import os
def src(own):
    p=own+566
    for dd in ('sd1053','sd1054'):
        if os.path.exists(f'{dd}/none-f{p:06d}.png'): return f'{dd}/none-f{p:06d}.png'
HH=6+len(head)*16+2
im=Image.new('RGB',(W,HH+3*(16+TH)+2),(18,18,18)); d=ImageDraw.Draw(im); y=5
for f,t in head:
    assert d.textlength(t,font=f)<W-10,(t,d.textlength(t,font=f)); d.text((5,y),t,font=f,fill=(240,240,240)); y+=16
for i,own in enumerate(fr):
    a=src(own); b=box(a); x=(i%4)*TW; yy=HH+(i//4)*(16+TH)
    t=f"own {own}, mine {own+566}, wiring {own-391}: L {b['x0']} T {b['y0']} B {539-b['y1']}"
    assert d.textlength(t,font=S)<TW-6,t
    d.text((x+4,yy+1),t,font=S,fill=(255,220,120)); im.paste(Image.open(a).convert('RGB').resize((TW,TH),Image.LANCZOS),(x,yy+16))
    print(own,b)
for j,own in enumerate((9033,9076)):
    a=src(own); b=box(a); cx=(b['x0']+b['x1'])//2; cy=(b['y0']+b['y1'])//2
    x0=max(0,min(960-(TW-2),cx-TW//2)); y0=max(0,min(540-TH,cy-TH//2)); x=(2+j)*TW; yy=HH+2*(16+TH)
    d.text((x+4,yy+1),f"own {own}, mine {own+566}: real size from x {x0}, y {y0}",font=S,fill=(255,220,120))
    im.paste(Image.open(a).convert('RGB').crop((x0,y0,x0+TW-2,y0+TH)),(x,yy+16))
im.save('camera-A3-patch1-ten-frames.png'); print(im.size, im.size[0]*im.size[1]/1e6)
