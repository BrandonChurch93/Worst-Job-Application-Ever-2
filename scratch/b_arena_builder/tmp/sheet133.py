from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
TW,TH=256,144; X0,Y0=0,396
frames=list(range(11668,11692,2))
L={(t,f):Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB') for t in ('A674','Q674') for f in [11666+0]+frames if f!=11666}
def cnt(t,f):
    if f==11668: return None
    a=np.asarray(L[(t,f)].crop((X0,Y0,X0+TW,Y0+TH))).astype(int); b=np.asarray(L[(t,f-2)].crop((X0,Y0,X0+TW,Y0+TH))).astype(int)
    return int((np.abs(a-b).max(axis=2)>8).sum())
head=100; lab=17; W=6*TW; H=head+4*(TH+lab)
s=Image.new('RGB',(W,H),(17,17,17)); d=ImageDraw.Draw(s)
lines=[
 ('SHEET 133, order 674: the floor answers on the strike. Lower left corner at real size (x 0 to 255, y 396 to 539 of the 960 by 540 draft picture), even played 11668 to 11690.',255),
 ("Tree: bd814772 + settings overlay 8c0d9379, drawn in /tmp/feet; draft tier; the film's own lens (row fight-G8); light: the dusk room as the film has it.",200),
 ('Rows 1 and 3: AS IT IS. Rows 2 and 4: WITH PATCH v2 (md5 dc6eff3b). Under each tile: played frame = own count; n = pixels of the tile (36864) that differ from the even frame before by over 8 of 255.',200),
 ('The hull of this head still moves through the corner (its trial lays it down on own 12066), so n is not the ground alone. The strike is own 12060 (odd played 11669): its first tile is 11670.',200),
 ('THE SPLASH IS NOT IN THE PICTURE: by probe of the lens, fall br lies off the right edge and fall bl stands under the bottom edge, 240 px before the lens and in line with the hull.',255)]
for i,(t,c) in enumerate(lines): d.text((8,5+i*18),t,font=F(13),fill=(c,c,c))
for band in range(2):
    for row,t in enumerate(('A674','Q674')):
        y=head+(band*2+row)*(TH+lab)
        for i in range(6):
            f=frames[band*6+i]
            s.paste(L[(t,f)].crop((X0,Y0,X0+TW,Y0+TH)),(i*TW,y))
            n=cnt(t,f)
            d.text((i*TW+4,y+TH+1),f"{'as is' if t=='A674' else 'patch'}  {f} = own {f+391}" + ('' if n is None else f"   n {n}"),font=F(12),fill=(255,255,255) if t=='Q674' else (190,190,190))
s.save('/tmp/p674/sheet133.png'); print(s.size, s.size[0]*s.size[1])
