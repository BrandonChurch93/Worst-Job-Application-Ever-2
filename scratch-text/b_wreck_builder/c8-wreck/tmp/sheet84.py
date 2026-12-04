from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
D='s47/l14s'
def sheet(out, heads, tiles, W, H, box):
    top = 6 + 13 * len(heads); cols = 3; rows = -(-len(tiles)//cols); L = 40; H0 = H; H = H + L
    S = Image.new('RGB', (W*cols, top + rows*H), (18,18,20)); d = ImageDraw.Draw(S)
    for i,h in enumerate(heads):
        assert d.textlength(h, font=F(10)) < W*cols-8, h
        d.text((6, 3+13*i), h, font=F(10), fill=(235,235,235))
    for i,(f,lab) in enumerate(tiles):
        x,y = (i%cols)*W, top+(i//cols)*H
        S.paste(Image.open(f'{D}/f{f}.png').convert('RGB').crop(box),(x,y+L))
        for k,line in enumerate(lab.split('//')):
            assert d.textlength(line, font=F(10)) < W-6, line
            d.text((x+4, y+13*k), line, font=F(10), fill=(255,255,0))
    S.save(out); print(out, S.size, round(S.size[0]*S.size[1]/1e6,3),'MP')
wall={8238:510,8239:556,8240:599,8241:640,8242:679,8243:716}
def lab(f, more): return f'slam tree {f} (join cb4be3a6: {f+9}), real size, draft. Wall {wall[f]} page px out; he lies at 549//'+more
tiles=[(8238,lab(8238,'Before the wall reaches him. Far lips stand lit behind him (as on 82u)//Cut film x 298-782, y 210-532 on every tile')),
 (8239,lab(8239,'Wall passes him (8238.8). Slab under him: now four pieces, up from 8238.8 to 8239.8//BELOW THE BAR: reads as one round plinth, the gaps between the four are not seen')),
 (8240,lab(8240,'Near cracks begin to open behind the wall (first at 8240.3)//Wall dust: OUT (behind a switch, off). Not seen as a streak, so taken out')),
 (8241,lab(8241,'Near cracks torn: no straight stroke over 70 film px (MEASURED by plan)//BELOW THE BAR: an even zigzag, still reads as drawn; one piece up at bottom left')),
 (8242,lab(8242,'Three heaved pieces in this cut, up at 8241.3, 8241.5, 8241.65 (17-27 film px high)//BELOW THE BAR: three alike small lumps with round tops, not floor heaving')),
 (8243,lab(8243,'Pieces sink back tilted (keep 40-46% of the tip). He is thrown.//BELOW THE BAR: near ground still mostly flat grey; pieces small and apart'))]
sheet('sheet-82v.png', [
 'WRECK sheet 82v - the slam floor at REAL SIZE (1 film px = 1 px), slam tree (wire-de41, scratch, NOT committed, NOT pushed), draft setting 960x540. Film frames of the slam tree; join cb4be3a6 numbers in brackets.',
 'One centre, page (773,460); wall by the boss helper table. CHANGED since 82u: slab under him four pieces (was nine in two rows); five pieces heave on the near ground as the wall passes (three inside this cut,',
 'two right of it at film x 796 and 815); near cracks torn with widths 0.9 to 7.5 film px; wall dust taken out. No Submit button on the floor on these frames (it lies there from 10069).',
 'MY OWN READING: BELOW THE BAR on asks b and c. The slab reads as a round plinth; the near pieces as three alike lumps; the zigzag is even. Next: unlike angular outlines, pieces side by side, uneven tear.'],
 tiles, 484, 322, (298,210,782,532))
