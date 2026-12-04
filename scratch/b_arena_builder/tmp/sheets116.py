# usage: sheets116.py TAG "extra line for 116" ; builds /tmp/sheet116..118 from /tmp/p197-FRAME-TAG.png
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
tag = sys.argv[1]; lines116 = [l for l in open('/tmp/sheet116-lines.txt').read().split('\n') if l.strip()]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
def head(w, lines):
    out = []
    for l in lines:
        out += textwrap.wrap(l, width=int(w / 6.4)) or ['']
    return out
def sheet(name, title, lines, tiles, cols, tw, th, lab=16):
    w = cols * tw; hl = head(w, lines); hh = 22 + 15 * len(hl) + 6
    rows = (len(tiles) + cols - 1) // cols
    im = Image.new('RGB', (w, hh + rows * (th + lab)), (17, 17, 17)); d = ImageDraw.Draw(im)
    d.text((6, 4), title, font=FB, fill=(255, 255, 255))
    for i, l in enumerate(hl): d.text((6, 22 + 15 * i), l, font=F, fill=(200, 200, 200))
    for i, (label, path) in enumerate(tiles):
        x = (i % cols) * tw; y = hh + (i // cols) * (th + lab)
        im.paste(Image.open(path).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + lab))
        if lab == 0: d.rectangle((x, y, x + 44, y + 15), fill=(17, 17, 17))
        d.text((x + 4, y + 1), label, font=F, fill=(255, 255, 255))
    im.save(name); print(name, im.size, round(im.size[0] * im.size[1] / 1e6, 3), 'MP')
tree = 'Tree: /tmp/smk = e504b67d (smoke try 54 on the join cb4be3a6) + day seams trial %s, uncommitted. Light state: full day after the blast (the walk to the press). Draft tier, 960 by 540.' % tag
sheet('/tmp/sheet116-trial-%s-three-whole.png' % tag, 'SHEET 116: day seams trial %s, film frames 10250, 10310, 10370 whole, each at 720 by 405' % tag, [tree] + lines116,
      [('%d trial %s' % (f, tag), '/tmp/p197-%d-%s.png' % (f, tag)) for f in (10250, 10310, 10370)], 1, 720, 405)
fr = list(range(10230, 10381, 10))
for n, part in ((117, fr[:8]), (118, fr[8:])):
    sheet('/tmp/sheet%d-trial-%s-strip.png' % (n, tag), 'SHEET %d: day seams trial %s, motion strip, every tenth film frame %d to %d, half size (480 by 270)' % (n, tag, part[0], part[-1]), [tree, 'NOT YET FADING (see sheet 116). Read left to right, top to bottom; the frame number is at the top left of each tile. Nothing committed.'],
          [('%d' % f, '/tmp/p197-%d-%s.png' % (f, tag)) for f in part], 2, 480, 270, 0)
