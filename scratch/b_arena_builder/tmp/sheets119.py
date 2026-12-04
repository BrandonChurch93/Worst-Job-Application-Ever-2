# usage: sheets119.py TAG LIFTTAG ; builds /tmp/sheet119..122 from /tmp/p197-FRAME-TAG.png ; texts from /tmp/sheet119-lines.txt (blocks split by a line "==")
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
tag, lift = sys.argv[1], sys.argv[2]
blocks = [[l for l in b.split('\n') if l.strip()] for b in open('/tmp/sheet119-lines.txt').read().split('\n==\n')]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
def head(w, lines):
    out = []
    for l in lines: out += textwrap.wrap(l, width=int(w / 6.4)) or ['']
    return out
def sheet(name, title, lines, tiles, cols, tw, th, lab=16):
    w = cols * tw; hl = head(w, lines); hh = 22 + 15 * len(hl) + 6
    rows = (len(tiles) + cols - 1) // cols
    im = Image.new('RGB', (w, hh + rows * (th + lab)), (17, 17, 17)); d = ImageDraw.Draw(im)
    d.text((6, 4), title, font=FB, fill=(255, 255, 255))
    for i, l in enumerate(hl): d.text((6, 22 + 15 * i), l, font=F, fill=(200, 200, 200))
    for i, (label, path, box) in enumerate(tiles):
        x = (i % cols) * tw; y = hh + (i // cols) * (th + lab)
        t = Image.open(path).convert('RGB')
        if box: t = t.crop(box)
        im.paste(t.resize((tw, th), Image.LANCZOS), (x, y + lab))
        if lab == 0: d.rectangle((x, y, x + 8 + int(d.textlength(label, font=F)), y + 15), fill=(17, 17, 17))
        d.text((x + 4, y + 1), label, font=F, fill=(255, 255, 255))
    im.save(name); mp = im.size[0] * im.size[1] / 1e6; print(name, im.size, round(mp, 3), 'MP'); assert mp <= 1.15
P = lambda f, t: '/tmp/p197-%d-%s.png' % (f, t)
tree = 'Tree: /tmp/smk = e504b67d (smoke try 54 on the join cb4be3a6) + day seams trial %s, uncommitted. Light state: full day after the blast (the walk to the press), the heat FADING by the walk\'s curve. Draft tier, 960 by 540.' % tag
join = 'The join: tree /tmp/slamp = e504b67d (the join cb4be3a6 with smoke try 54), clean, the same light state.'
sheet('/tmp/sheet119-trial-%s-three-whole.png' % tag, 'SHEET 119: day seams trial %s, FADING, film frames 10250, 10310, 10370 whole and the join\'s 10370, each at 592 by 333' % tag, [tree, join] + blocks[0],
      [('%d trial %s' % (f, tag), P(f, tag), None) for f in (10250, 10310, 10370)] + [('10370 the join with try 54', P(10370, 'K54'), None)], 2, 592, 333)
fr = list(range(10230, 10381, 10))
for n, part in ((120, fr[:8]), (121, fr[8:])):
    sheet('/tmp/sheet%d-trial-%s-strip.png' % (n, tag), 'SHEET %d: day seams trial %s, FADING, motion strip, every tenth film frame %d to %d, half size (480 by 270)' % (n, tag, part[0], part[-1]), [tree] + blocks[1],
          [('%d' % f, P(f, tag), None) for f in part], 2, 480, 270, 0)
sheet('/tmp/sheet122-trial-%s-curve-pair.png' % tag, 'SHEET 122: the plain curve beside the lifted one, film frames 10295 (three quarters of the walk) and 10370 (the press), each at 592 by 333' % (), [tree] + blocks[2],
      [('10295 PLAIN curve (trial %s)' % tag, P(10295, tag), None), ('10295 LIFTED (%s)' % lift, P(10295, lift), None), ('10370 PLAIN curve (trial %s)' % tag, P(10370, tag), None), ('10370 LIFTED (%s)' % lift, P(10370, lift), None)], 2, 592, 333)
box = (190, 250, 490, 540)
sheet('/tmp/sheet123-trial-%s-near.png' % tag, 'SHEET 123: the fork and the south east arm near, crop x 190 to 490, y 250 to 540 of the 960 picture, shown at 2 to 1' % (), [tree, join] + blocks[3],
      [('10360 trial %s' % tag, P(10360, tag), box), ('10370 trial %s' % tag, P(10370, tag), box)], 2, 600, 580)
