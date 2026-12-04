import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BOX={8232:(477,282,568,314),8236:(473,235,552,264),8238:(472,219,546,246),8239:(471,213,544,240)}
def btn(f):
    x0,y0,x1,y1=BOX.get(f,(471,209,543,236))
    a=np.asarray(Image.open(f's47/l12s/f{f}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f's47/l11s/f{f}.png').convert('RGB')).astype(int)
    bx=a[y0-3:y1+3,x0-3:x1+3]; org=(bx[:,:,0]>200)&(bx[:,:,1]>70)&(bx[:,:,1]<190)&(bx[:,:,2]<110)
    df=np.abs(a-b).max(axis=2)[y0-3:y1+3,x0-3:x1+3]
    return int(org.sum()), int((df>8).sum()), (x0,y0,x1,y1)
def sheet(out, heads, tiles, W, H, box, scale):
    top = 6 + 13 * len(heads); cols = 3; rows = -(-len(tiles)//cols); L = 44; H0 = H; H = H + L
    S = Image.new('RGB', (W*cols, top + rows*H), (18,18,20)); d = ImageDraw.Draw(S)
    for i,h in enumerate(heads): d.text((6, 3+13*i), h, font=F(10), fill=(235,235,235))
    for i,(f,lab) in enumerate(tiles):
        x,y = (i%cols)*W, top+(i//cols)*H
        im = Image.open(f's47/l12s/f{f}.png').convert('RGB').crop(box)
        if scale != 1: im = im.resize((W,H0), Image.LANCZOS)
        S.paste(im,(x,y+L))
        o,c,bb = btn(f)
        lines = lab.split('//') + [f'Submit button (x {bb[0]}-{bb[2]}, y {bb[1]}-{bb[3]}): {o} orange film px; {c} film px changed']
        for k,line in enumerate(lines):
            assert d.textlength(line, font=F(10)) < W-6, line
            d.text((x+4, y+14*k+1), line, font=F(10), fill=(255,255,0))
    S.save(out); print(out, S.size, round(S.size[0]*S.size[1]/1e6,3),'MP')
wall={8232:193,8236:412,8238:510,8239:556,8240:599,8241:640,8242:679,8243:716,8244:751,8247:840}
def lab(f, more=''):
    return f'slam tree {f} (join cb4be3a6: {f+9}). Wall {wall[f]} page px from the feet; he lies at 622' + ('//'+more if more else '')
real=[(8238,lab(8238,'REAL SIZE, draft, cut film x 298-782 y 210-538. Orange dashes: lit edges of my lips')),
      (8239,lab(8239,'real size. My lips stop 470 px from the feet: nothing lifts on the lit floor by him')),
      (8240,lab(8240,'real size. Near ground (lower half): flat; nothing of mine may rise there')),
      (8241,lab(8241,'real size. The slab he lay on opens: low pale steps (rise capped 5.5 page px)')),
      (8242,lab(8242,'real size. The near cracks open: flat dark strokes, no lit lip seen')),
      (8243,lab(8243,'real size. He is thrown; the pieces under him lift with him'))]
sheet('sheet-82t.png', ['WRECK sheet 82t - the slam floor at REAL SIZE (1 film px = 1 px), slam tree (wire-de41, scratch, not committed), draft setting 960x540. Frames in film frames of the slam tree; join cb4be3a6 numbers in brackets (contact 8229 here = 8238 there).',
  'MENDED since 82o: pale veil out (8230), the heap of nine stones (the white box) spread, pale strips drawn as solid pieces, a lit hot edge on each lip. BELOW THE BAR: the floor before him does not heave; the lips read as orange dashes in the dark band.', 'Submit button counts in film px at 960; "changed" = px over 8 levels against the draw before the mends.'], real, 484, 328, (298,210,782,538), 1)
seven=[(8232,lab(8232,'half size. Cracks run out from the feet')),(8236,lab(8236,'half size. lips lift behind the wall in the dark band')),(8240,lab(8240,'half size. wall 23 px short of him')),
       (8241,lab(8241,'half size. slab under him opens')),(8242,lab(8242,'half size. near mains open')),(8244,lab(8244,'half size. white box gone; pale strip at right gone')),(8247,lab(8247,'half size. he flies; debris settles'))]
sheet('sheet-82s.png', ['WRECK sheet 82s - the same seven frames as sheet 81s, slam tree (wire-de41, scratch, not committed), draft 960x540 shown at HALF size (cut film y 124-540). Join cb4be3a6 frame numbers in brackets.',
  'Counts in film px at 960. The Submit button lies far behind the feet in this lens; its film box is written on each tile (the lens moves until 8240). "Changed" = px over 8 levels against the draw before the mends.'], seven, 484, 208, (0,124,960,540), 0.5)
