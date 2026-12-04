from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
D='s47/l13s'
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
tiles=[(8238,lab(8238,'Lips of floor stand lit before him (they rise from 8230 near the print outward)//Cut film x 298-782, y 210-532 on every tile')),
 (8239,lab(8239,'Wall passes him (8238.8). Slab under him begins to break (8238.6 to 8239.7)//BELOW THE BAR: its pieces are still low grey steps')),
 (8240,lab(8240,'Far lips lie back (each up in 1 frame, flat again by 7); two near cracks begin//Dust of the wall: low, one frame behind; not seen as a streak at this size')),
 (8241,lab(8241,'Near cracks open outward. BELOW THE BAR: ruled dark strokes, no lit lip,//no tipped slab yet (critic ask c: not done)')),
 (8242,lab(8242,'BELOW THE BAR: one long ruled line across the near ground (critic ask c)//(in this tree he still lies; the boss helper lifts him from 8239 in its own)')),
 (8243,lab(8243,'He is thrown; near cracks at full width (mains up to 3.2 page px)//Slab under him: nine low pieces; ask d (3 or 4 unlike pieces) not done'))]
sheet('sheet-82u.png', [
 'WRECK sheet 82u - the slam floor at REAL SIZE (1 film px = 1 px), slam tree (wire-de41, scratch, NOT committed, NOT pushed), draft setting 960x540. Film frames of the slam tree; join cb4be3a6 numbers in brackets.',
 'NEW CENTRE by the Builder 7:50 AM MT: the print of the striking foreleg, page (773,460). Wall by the boss helper table (same law). MENDED since 82t: lips turned to show a lit top face with a dark face under the low end;',
 'the lit stroke along the top is out; the wall dust is low, thin and one frame late. MEASURED on 8240 with all my work hidden: the orange shapes in the box I called the Submit button (film x 471-544, y 209-240) are MINE:',
 'slam plates in the warm light, standing on and before the button (2,204 film px in that box and 1,198 film px in its 10 px ring change). The button itself is flat on the floor, a thin band there. NOT YET MENDED.'],
 tiles, 484, 322, (298,210,782,532))
