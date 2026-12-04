import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from capm import measure
from figm import figure
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
GAP, LAB, HEAD = 4, 14, 62
Y = (255, 220, 120)
JOIN = 'Local join scratch/j21 96784885 = cb4be3a6 + local camera a9dae8a9; sky commit in it 08095736; the acting helper\'s press patch draft 2 applied, not committed.'
LENS = "Trial row 'press' 10300 to 10400, lens still: on arena at (905, 640), lift 30, az -82, el 35, tall 242, fov 40, drop 0.14. Nothing committed."
P, HD, ASIS, ROW, P2, HD2 = '/tmp/k1/sd211', '/tmp/k1/sd212', '/tmp/k1/sd203', '/tmp/k1/sd211', '/tmp/k1/sd211', '/tmp/k1/sd212'
from seen2 import *
PAGE = (662, 578)
fr = lambda d, f: f'{d}/f{f:06d}.png'
def wrapf(W, texts, fn):
    out = []
    for t in texts:
        cur = ''
        for w in t.split(' '):
            if _d0.textlength((cur + ' ' + w).strip(), font=fn) < W - 12: cur = (cur + ' ' + w).strip()
            else: out.append(cur); cur = w
        out.append(cur)
    return out
_d0 = ImageDraw.Draw(Image.new('RGB', (4, 4)))
def headh(W): return 26 + 14 * len(wrapf(W, [JOIN, LENS], font(10))) + 6
def sheet(W, H, title):
    im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
    assert d.textlength(title, font=bold(13)) < W - 10, (title, d.textlength(title, font=bold(13)), W)
    d.text((5, 4), title, font=bold(13), fill=(255, 255, 255))
    for i, t in enumerate(wrapf(W, [JOIN, LENS], font(10))): d.text((5, 24 + i * 14), t, font=font(10), fill=(210, 210, 210))
    return im, d
def lines(d, W, y, LINES):
    for i, t in enumerate(LINES):
        assert d.textlength(t, font=font(11)) < W - 10, (t, d.textlength(t, font=font(11)), W)
        d.text((5, y + i * 15), t, font=font(11), fill=(225, 225, 225))
_d = ImageDraw.Draw(Image.new('RGB', (4, 4)))
def wrap(W, texts):
    out = []
    for t in texts:
        if not t: continue
        cur = ''
        for w in t.split(' '):
            if _d.textlength((cur + ' ' + w).strip(), font=font(11)) < W - 12: cur = (cur + ' ' + w).strip()
            else: out.append(cur); cur = '   ' + w
        out.append(cur)
    return out
def done(im, path):
    W, H = im.size; assert W * H <= 1150000 and max(W, H) <= 1400, (W, H, W * H); im.save(path); print(path, W, H, W * H)
t3 = lambda v: '(%d,%d,%d)' % tuple(v)
M = {f: measure(fr(HD, f)) for f in (10370, 10374, 10380, 10390)}
MP = {f: measure(fr(P, f)) for f in (10330, 10352, 10370, 10378)}
F = {f: figure(fr(HD, f))[0] for f in (10370, 10374, 10390)}
def gap(f):
    a = np.asarray(Image.open(fr(HD, f)).convert('RGB')).astype(int); wb = M[f]['word box']
    reg = (a.sum(axis=2) < 150)[wb[2]:wb[3] + 1, wb[0] - 240:wb[0]]; xs = np.nonzero(reg)[1]
    return int(240 - xs.max() - 1)
def rim(f):
    b = [x for x in F[f] if x[2] - x[1] > 300 and x[4] > 900]
    return 1079 - max(x[4] for x in b) if b else None
def feet(f):
    b = [x for x in F[f] if x[2] < M[f]['cap box'][0] and x[4] - x[3] > 40]
    return 1079 - max(x[4] for x in b), min(x[1] for x in b)
if sys.argv[1] == 'num':
    for f in M: print(f, 'hd', M[f], 'gap', gap(f))
    for f in MP: print(f, 'preview', MP[f])
    for f in F: print(f, 'blobs', F[f], 'rim', rim(f), 'feet', feet(f))
if sys.argv[1] == 'a':
    FR = (10330, 10354, 10366, 10370, 10374, 10390); TW, TH = 480, 270; W = 2 * TW + 3 * GAP
    LINES = ['MEASURED at 960. Cap face median: ' + '; '.join(f'{f} {t3(MP[f]["median"])}' for f in MP) + '. Approved (233,101,24). Thirds left to right: ' + '; '.join(f'{f} ' + ' '.join(t3(t) for t in MP[f]['thirds']) for f in MP) + '.',
             f'MEASURED at 1920. Cap face on 10352 (no fist on it) {MP[10352]["cap wide"] * 2} px wide, {round(MP[10352]["share"] * 100)} in 100 of the frame. Word Submit {M[10370]["word wide"]} px wide. On 10370: ground under his lower shoe {feet(10370)[0]} px, his leftmost part {feet(10370)[1]} px from the left edge, the socket rim {rim(10370)} px and the cap face {M[10370]["cap lowest px under edge"]} px above the lower edge.',
             SEEN_A, SEEN_A2, SEEN_A3]
    LINES = wrap(W, LINES)
    H = HEAD + 3 * (TH + LAB + GAP) + len(LINES) * 15 + 8
    im, d = sheet(W, H, 'SHEET C2a (draft 2)  THE PRESS THROUGH THE NEAR LENS, SIX WHOLE FRAMES   DARK ROOM   draft tier')
    for i, f in enumerate(FR):
        x, y = GAP + (i % 2) * (TW + GAP), HEAD + (i // 2) * (TH + LAB + GAP)
        d.text((x + 2, y + 1), f'{f} whole, shown {TW} by {TH}' + (' (contact)' if f == 10370 else ''), font=bold(10), fill=Y)
        im.paste(Image.open(fr(P, f)).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y + LAB))
    lines(d, W, HEAD + 3 * (TH + LAB + GAP) + 2, LINES); done(im, '/tmp/k1/sheetC2a-press-six-d2.png')
if sys.argv[1] == 'b':
    W = 960 + 2 * GAP; SW, SH = 600, 140
    wb = M[10370]['word box']; X0, Y0 = wb[0] - 220, wb[2] - 24
    LINES = ['MEASURED at 1920. Clear orange between the fist and the S, level with the word: ' + ', '.join(f'{f} {gap(f)} px' for f in M) + '.',
             f'Word Submit {M[10370]["word wide"]} px wide, {M[10370]["word tall"]} px over its slant. Word box left edge: ' + ', '.join(f'{f} x {M[f]["word box"][0]} y {M[f]["word box"][2]}' for f in M) + '.',
             'Cap face median and thirds: ' + '; '.join(f'{f} {t3(M[f]["median"])} ' + ' '.join(t3(t) for t in M[f]['thirds']) for f in (10370, 10380, 10390)) + '.',
             SEEN_B1, SEEN_B2]
    CW = W - SW - 3 * GAP; LINES = wrap(CW, LINES); assert len(LINES) * 15 < 3 * (SH + LAB + GAP), len(LINES)
    H = HEAD + LAB + 540 + GAP + 3 * (SH + LAB + GAP) + 4
    im, d = sheet(W, H, 'SHEET C2b (draft 2)  THE CONTACT FRAME 10370 AND THE WORD AT RENDER PX   DARK ROOM   draft tier')
    d.text((GAP + 2, HEAD + 1), '10370 whole, the contact, drawn 1920 by 1080, shown 960 by 540', font=bold(10), fill=Y)
    im.paste(Image.open(fr(HD, 10370)).convert('RGB').resize((960, 540), Image.LANCZOS), (GAP, HEAD + LAB))
    for i, f in enumerate((10370, 10380, 10390)):
        y = HEAD + LAB + 540 + GAP + i * (SH + LAB + GAP)
        d.text((GAP + 2, y + 1), f'{f} at render px, {SW} by {SH}, from x {X0} y {Y0} of the 1920 frame', font=bold(10), fill=Y)
        im.paste(Image.open(fr(HD, f)).convert('RGB').crop((X0, Y0, X0 + SW, Y0 + SH)), (GAP, y + LAB))
    for i, t in enumerate(LINES): d.text((SW + 2 * GAP + 4, HEAD + LAB + 540 + GAP + 2 + i * 15), t, font=font(11), fill=(225, 225, 225))
    done(im, '/tmp/k1/sheetC2b-contact-word-d2.png')
if sys.argv[1] == 'c':
    TW, TH = 560, 315; W = 2 * TW + 3 * GAP; HEAD = headh(W)
    LINES = wrap(TW, SEEN_C); assert len(LINES) * 15 < TH + LAB, len(LINES)
    H = HEAD + 2 * (TH + LAB + GAP) + 4
    im, d = sheet(W, H, 'SHEET C2c (draft 2)  THE CUT BACK AT 10400, BEFORE AND AFTER   DARK ROOM   draft tier')
    for i, (p, t) in enumerate([(fr(P, 10399), '10399 whole, the last frame of the near row, shown 560 by 315'), (fr(ROW, 10400), '10400 whole, the first frame after the cut: the whole page, turning'), (fr(P2, 10401), '10401 whole')]):
        x, y = GAP + (i % 2) * (TW + GAP), HEAD + (i // 2) * (TH + LAB + GAP)
        d.text((x + 2, y + 1), t, font=bold(10), fill=Y); im.paste(Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y + LAB))
    for i, t in enumerate(LINES): d.text((TW + 2 * GAP + 4, HEAD + TH + LAB + GAP + 4 + i * 15), t, font=font(11), fill=(225, 225, 225))
    done(im, '/tmp/k1/sheetC2c-cut-back-d2.png')
if sys.argv[1] == 'd':
    SW, SH = 600, 140; W = 2 * SW + 3 * GAP
    wb = M[10370]['word box']; X0, Y0 = wb[0] - 220, wb[2] - 24
    LINES = wrap(W, SEEN_D)
    H = HEAD + 4 * (SH + LAB + GAP) + len(LINES) * 15 + 8
    im, d = sheet(W, H, 'SHEET C2d (draft 2)  THE WORD SUBMIT AT RENDER PX ON EIGHT FRAMES, AND ITS SHIFT   DARK ROOM   draft tier')
    for i, f in enumerate((10370, 10372, 10376, 10378, 10384, 10390, 10399, 10400)):
        x, y = GAP + (i % 2) * (SW + GAP), HEAD + (i // 2) * (SH + LAB + GAP)
        src = fr(HD if f in (10370, 10390) else HD2, f); x0, y0 = (X0, Y0) if f < 10400 else PAGE
        d.text((x + 2, y + 1), f'{f} at render px, {SW} by {SH}, from x {x0} y {y0} of the 1920 frame' + (' (the whole page)' if f == 10400 else ''), font=bold(10), fill=Y)
        im.paste(Image.open(src).convert('RGB').crop((x0, y0, x0 + SW, y0 + SH)), (x, y + LAB))
    lines(d, W, HEAD + 4 * (SH + LAB + GAP) + 2, LINES); done(im, '/tmp/k1/sheetC2d-word-d2.png')
