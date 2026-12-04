from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
GAP, LAB, HEAD = 4, 16, 56
CW, CH = 332, 380
W = 4 * CW + 5 * GAP; H = HEAD + 2 * (LAB + CH) + 4
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
Y = (255, 220, 120)
d.text((6, 4), 'SHEET Q  THE CUT ONTO THE LANDED SHOT, 9305 TO 9308 AT REAL SIZE, TWO WAYS   DARK ROOM   FINAL', font=bold(13), fill=(255, 255, 255))
d.text((6, 22), 'Trial, nothing committed. Local join j20 f5f81ab1. Frames drawn 1920 by 1080, cuts at render pixels. Top row (a) as it is: crown shot to 9305, landed from 9306.', font=font(12), fill=(210, 210, 210))
d.text((6, 38), 'Bottom row (b) the cut one frame later: crown shot holds through 9306, landed starts on 9307 (two scratch numbers in my rows, cue times and planned seconds as they are).', font=font(12), fill=(210, 210, 210))
BOXB = (1228, 700)
LINES = ['WHAT I SEE. (a) 9306: stacked stepped copies of',
 'his legs and of the card edge, the ground a smear.',
 '(b) 9306: the crown shot holds one frame more and',
 'he is out of it but for a pale blur on the bottom',
 'edge. (b) 9307 is the picture of (a) 9307: he',
 'nearly sharp, the ground smeared. 9308 the same.',
 'So (b) moves the fault off the landed shot and',
 'leaves a frame without him before the cut.',
 '',
 'WHO OWNS IT. The last frame of his fall is the',
 "fight helper's (fightAt, src/boss/fight): MEASURED",
 'his middle 114.4 px over the floor at 9305, 61.0',
 'at 9305.75, 39.5 from 9306. The landed lens rides',
 'on him at every step of the shutter, so the copies',
 'on 9306 are his own change of pose inside the',
 'half frame the shutter is open (STATED from code).',
 '',
 'COST OF SMOOTHER STEPS. The 24 is the kit number',
 'config/showcase.json "final": samplesPerFrame.',
 'Not mine. MEASURED: a FINAL frame here takes about',
 '7 min at 24; 48 steps would be about twice that',
 '(STATED, not drawn). Steps set off from frame to',
 'frame: not in the kit now; who owns it UNKNOWN.']
A, B = '/tmp/k1/sd171/', '/tmp/k1/sd174/'
BOX = {9305: (1228, 700), 9306: (786, 420), 9307: (786, 420), 9308: (786, 420)}
def cut(path, f, col, rowi, label, box=None):
    bx, by = box or BOX[f]
    x = GAP + col * (CW + GAP); y = HEAD + rowi * (LAB + CH)
    t = f'{label}  x {bx} to {bx + CW}, y {by} to {by + CH}'
    assert d.textlength(t, font=bold(10)) < CW - 4, t
    d.text((x + 2, y + 2), t, font=bold(10), fill=Y)
    im.paste(Image.open(f'{path}f{f:06d}.png').convert('RGB').crop((bx, by, bx + CW, by + CH)), (x, y + LAB))
cut(A, 9305, 0, 0, '(a) 9305 crown')
cut(A, 9306, 1, 0, '(a) 9306 landed, first')
cut(A, 9307, 2, 0, '(a) 9307 landed')
cut(B, 9308, 3, 0, '(a)(b) 9308 landed')
cut(B, 9306, 1, 1, '(b) 9306 crown, last', BOXB)
cut(B, 9307, 2, 1, '(b) 9307 landed, first')
x0 = GAP; y0 = HEAD + LAB + CH + 2
tw, th = 162, 91
T = [(A, 9305, '9305 (a)(b)'), (A, 9306, '9306 (a)'), (A, 9307, '9307 (a)'), (B, 9306, '9306 (b)'), (B, 9307, '9307 (b)'), (B, 9308, '9308 (a)(b)')]
d.text((x0 + 2, y0), f'whole frames, shown {tw} by {th}', font=bold(10), fill=Y)
for i, (p, f, t) in enumerate(T):
    x = x0 + (i % 2) * (tw + GAP); y = y0 + 14 + (i // 2) * (th + 14)
    d.text((x + 2, y), t, font=bold(10), fill=Y)
    im.paste(Image.open(f'{p}f{f:06d}.png').convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + 12))
x3 = GAP + 3 * (CW + GAP); y3 = HEAD + LAB + CH + 4
for i, t in enumerate(LINES):
    assert d.textlength(t, font=font(11)) < CW - 2, t
    d.text((x3 + 2, y3 + i * 14), t, font=font(11), fill=(225, 225, 225))
assert y3 + len(LINES) * 14 <= H and y0 + 14 + 3 * (th + 14) <= H
assert W * H <= 1150000 and W <= 1400, (W, H, W * H)
im.save('/tmp/k1/sheetQ-landed-cut.png'); print(W, H, W * H)
