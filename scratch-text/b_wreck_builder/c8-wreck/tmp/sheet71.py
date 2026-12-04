# python3 tmp/sheet71.py zone|heat OUT JOINDIR MINEDIR f1,f2,f3,f4 : sheet 71. Two tiles a row, whole frames at half size.
# zone: left mine with the kept ground outlined, right the same frame clean, the counts under the row. heat: left the join's, right mine.
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/user/workspace/wja-scratch/c8/wreck/tmp')
from m70 import measure, load
from outline import outline
from redrow import fig
MODE, OUT, J, M = sys.argv[1:5]; frames = [int(x) for x in sys.argv[5].split(',')]
JD = lambda f: f'{J}/f{f}.png' if __import__('os').path.exists(f'{J}/f{f}.png') else f'{J[:-1]}3/f{f}.png'
GONE = 10046
heat = lambda f: 0.2 + 0.8 * math.exp(-(f - GONE) / 150) if f >= GONE else 1
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
TW, TH = (460, 259) if MODE == 'zone' else (480, 270); LH = 38 if MODE == 'zone' else 14; top = 44
S = Image.new('RGB', (TW * 2, top + len(frames) * (TH + LH)), (18, 18, 20)); d = ImageDraw.Draw(S)
W = (235, 235, 235); Y = (255, 255, 0)
if MODE == 'zone':
    d.text((6, 2), 'SHEET 71a, wreck: where the two grounds meet. Draft setting 960 by 540, whole frames shown at 0.48 size. LOCAL TRIAL, uncommitted, against join cb4be3a6.', font=F(10), fill=W)
    d.text((6, 14), 'Left: mine with the kept ground outlined. Cyan: the kept ground (the join\'s own, whole). Yellow dashes: the end of the soft edge. Magenta dots: the farthest its tongues reach.', font=F(10), fill=W)
    d.text((6, 26), 'Right: the same frame clean. Outline placed by a fit to the button and the words, within about 3 px (5 px at 10400). First frame of the walk: 10070. Zone: the join\'s from 10046.', font=F(10), fill=W)
else:
    d.text((6, 2), 'SHEET 71b, wreck: the ground after the blast, before the walk and into it. Draft setting 960 by 540, whole frames shown at half size. LOCAL TRIAL, uncommitted.', font=F(10), fill=W)
    d.text((6, 14), 'Left: join cb4be3a6. Right: mine, same film frame. First frame of the walk: 10070 (10069 is the last before it). Heat is my ground\'s own number, 1 at the blast\'s end.', font=F(10), fill=W)
    d.text((6, 26), 'Red share: film px of the whole picture outside the button\'s face with red over 150 and red more than twice green, in 100. Join first, then mine.', font=F(10), fill=W)
def tag(x, y, s, w=None):
    w = w or int(d.textlength(s, font=F(11))) + 8
    d.rectangle((x, y, x + w, y + 15), fill=(0, 0, 0)); d.text((x + 4, y + 1), s, font=F(11), fill=Y)
def redshare(a, box):
    x0, y0, x1, y1 = box; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    r = a[max(0, cy - 150):cy + 150, max(0, cx - 300):cx + 300]; R, G = r[..., 0], r[..., 1]
    return 100.0 * ((R > 150) & (R > 2 * G)).mean()
def wordsbox(ja, ma, box):
    # the words' box in the film: from the letters found in the join's picture (dark px on the pale floor above the button): the box is 192 page px wide about them and 32 high from
    # their top; grown by 10 draft px (20 px at 1920). Returns the differing px in it and how many of them by more than 8 levels.
    x0, y0, x1, y1 = box; cx = (x0 + x1) // 2; sc = (x1 - x0 + 1) / 175.0
    reg = np.zeros(ja.shape[:2], bool); reg[max(0, int(y0 - 300 * sc)):max(0, int(y0 - 250 * sc)), max(0, int(cx - 110 * sc)):int(cx + 110 * sc)] = True
    let = reg & (ja.mean(2) < 120); ys, xs = np.where(let)
    if not len(ys): return None
    mx = (xs.min() + xs.max()) / 2; hw = 96 * 0.985 * sc; top = ys.min(); bot = top + 32 * 0.985 * sc
    d = np.abs(ja - ma).max(2)[max(0, int(top - 10)):int(np.ceil(bot + 10)) + 1, int(mx - hw - 10):int(np.ceil(mx + hw + 10)) + 1]
    return int((d > 0).sum()), int((d > 8).sum()), d.size
out = []
for i, f in enumerate(frames):
    y = top + i * (TH + LH)
    m = Image.open(f'{M}/f{f}.png').convert('RGB'); j = Image.open(JD(f)).convert('RGB')
    o = measure(JD(f), f'{M}/f{f}.png')
    if MODE == 'zone':
        wide = (o['box'][2] - o['box'][0]) < 120
        x0, y0, x1, y1 = o['box']; c = ((x0 + x1) / 2, (y0 + y1) / 2)
        left = Image.fromarray(outline(np.asarray(m), 'wide' if wide else 'home', c=c))
        S.paste(left.resize((TW, TH), Image.LANCZOS), (0, y)); S.paste(m.resize((TW, TH), Image.LANCZOS), (TW, y))
        tag(0, y, f'film frame {f}, mine, zone outlined'); tag(TW, y, f'film frame {f}, mine, clean')
        e, r = o['f_edge'], o['f_ring']
        a = 'figure not found' if o['arrow'] is None else f'figure {o["arrow"]} of {o["arrowpx"]}'
        a2 = '' if o['arrow'] is None else f'; round him {o["arrow10"]} of {o["arrow10px"]} differ, {o["arrow_up"]} over 8 up'
        d.text((4, y + TH + 1), f'{f}: differing film px against the join: face {o["f_face"][0]} of {o["f_face"][1]}; word {o["f_word"][0]} of {o["f_word"][1]}; cap rim with slit and housing {e[0]} of {e[1]}; letters {o["letters"]} of {o["letterspx"]}; {a}.', font=F(10), fill=W)
        wb = wordsbox(load(JD(f)), load(f'{M}/f{f}.png'), o['box']); o['wordsbox'] = wb
        d.text((4, y + TH + 25), f'Words\' box grown by 20 px at 1920 (10 film px): {wb[0]} of {wb[2]} film px differ, {wb[1]} over 8 levels' + ('.' if not wb[0] else ' (my ground\'s tone at the band\'s ends; smoke begins 14 film px under the box).') if wb else 'words not found', font=F(10), fill=W)
        d.text((4, y + TH + 13), f'Ground 10 film px round each: round the button {r[0]} of {r[1]} differ, {r[2]} over 8 levels up; round the letters {o["words10"]} of {o["words10px"]} differ, {o["words_up"]} over 8 up{a2}.', font=F(10), fill=W)
    else:
        ja, ma = load(JD(f)), load(f'{M}/f{f}.png')
        S.paste(j.resize((TW, TH), Image.LANCZOS), (0, y)); S.paste(m.resize((TW, TH), Image.LANCZOS), (TW, y))
        tag(0, y, f'film frame {f}, join cb4be3a6'); tag(TW, y, f'film frame {f}, mine, heat {heat(f):.2f}')
        rs = (fig(JD(f))[0], fig(f'{M}/f{f}.png')[0]); o['red'] = rs
        d.text((4, y + TH + 1), f'{f}: red share: join {rs[0]:.2f} in 100, mine {rs[1]:.2f} in 100. Face {o["f_face"][0]} of {o["f_face"][1]} differing film px, word {o["f_word"][0]} of {o["f_word"][1]}, rim with slit and housing {o["f_edge"][0]} of {o["f_edge"][1]}.', font=F(10), fill=W)
    out.append((f, o))
S.save(OUT); print(S.size, round(S.size[0] * S.size[1] / 1e6, 3), 'MP')
for f, o in out: print(f, {k: v for k, v in o.items() if k in ('f_face', 'f_word', 'f_edge', 'f_ring', 'letters', 'letterspx', 'words10', 'words10px', 'words_up', 'arrow', 'arrowpx', 'arrow10', 'arrow10px', 'arrow_up', 'red', 'box', 'wordsbox')})
