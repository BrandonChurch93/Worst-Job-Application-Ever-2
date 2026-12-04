# python3 pipeline/c8s/email-sheet.py <sheet> : review sheets of the one-field step 1 (change note 012), made from frames kept by email-draw.mjs.
# Every picture is untouched: labels stand in bands outside the pictures. A sheet is a PNG of at most 1.15 megapixels.
import subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = 'out/work/email'
JOIN = 'cb4be3a6'
BOLD = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
TEXT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
SMALL = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
BAND = 16
INK = (20, 20, 20)
PAPER = (255, 255, 255)
WAS = (232, 232, 238)
NEW = (255, 240, 224)

def head():
    out = subprocess.run(['git', 'status', '--porcelain', '--', 'src', 'pipeline/c8s'], capture_output=True, text=True).stdout.strip()
    sha = subprocess.run(['git', 'rev-parse', '--short=8', 'HEAD'], capture_output=True, text=True).stdout.strip()
    return f'{sha}{" + uncommitted work" if out else ""}'

def frame(tag, n):
    if tag == 'approved':
        return Image.open('references/approved/step1-fire.png').convert('RGB')
    if tag == 'newest':
        # The newest draw that holds this frame (no change since the older draw touches the frames taken from it)
        import os
        tag = next(t for t in NEWEST if os.path.exists(f'{ROOT}/{t}/f{n:05d}.png'))
    return Image.open(f'{ROOT}/{tag}/f{n:05d}.png').convert('RGB')

NEWEST = ['one-t', 'one-s', 'one-q']

class Sheet:
    def __init__(self, w, h, title, lines):
        self.im = Image.new('RGB', (w, h), PAPER)
        self.d = ImageDraw.Draw(self.im)
        self.d.text((8, 5), title, font=BOLD, fill=INK)
        for i, line in enumerate(lines):
            self.d.text((8, 23 + i * 15), line, font=SMALL, fill=INK)
        self.top = 26 + len(lines) * 15

    def put(self, im, x, y, label, tint=NEW):
        self.d.rectangle([x, y, x + im.width - 1, y + BAND - 1], fill=tint)
        self.d.text((x + 4, y + 1), label, font=TEXT, fill=INK)
        self.im.paste(im, (x, y + BAND))

    def save(self, name):
        w, h = self.im.size
        assert w * h <= 1_150_000, f'{w}x{h} is over 1.15 megapixels'
        path = f'out/work/{name}.png'
        self.im.save(path, optimize=True)
        print(f'email-sheet: {path} {w}x{h} = {w * h / 1e6:.3f} megapixels')

def whole(tag, n, w):
    return frame(tag, n).resize((w, w * 9 // 16), Image.LANCZOS)

def cut(tag, n, x, y, w, h):
    return frame(tag, n).crop((x, y, x + w, y + h))

def rise_strip(tag):
    frames = list(range(1218, 1315, 6))
    s = Sheet(1440, 56 + 3 * (135 + BAND) + 250 + BAND, f'E1a  STEP 1, ONE EMAIL FIELD: THE KEYBOARD RISE (change note 012 item 5), film frames 1218 to 1314, every sixth',
              [f'join {JOIN}; head {head()}; branch agent/c8s-email; draft tier; film only (email=one). Whole frames, uncut, at 240 wide; last tile: as it stands. Lower row: two cuts at real size.',
               'Rise 1218 to 1314 (1.6 s; as it stands 1230 to 1278, 0.8 s): the page parts 1218 to 1240, the deck climbs 130 px to its seat on 1301, then settles.'])
    y0 = 56
    for i, n in enumerate(frames):
        s.put(whole(tag, n, 240), (i % 6) * 240, y0 + (i // 6) * (135 + BAND), f'draft {n}')
    s.put(whole('was', 1254, 240), 5 * 240, y0 + 2 * (135 + BAND), 'AS IT STANDS 1254', WAS)
    y1 = y0 + 3 * (135 + BAND)
    s.put(cut(tag, 1254, 30, 690, 720, 250), 0, y1, 'draft 1254, real size: the deck deep in the well, the wall of the well throwing its shadow on the top rows')
    s.put(cut(tag, 1308, 30, 640, 720, 250), 720, y1, 'draft 1308, real size: seated 7 frames ago: a haze of dust at the rim, the caps still rattling')
    s.save('email-E1a-rise-strip')

def rise_beside(tag):
    s = Sheet(1440, 41 + 540 + BAND + 180 + BAND, f'E1b  STEP 1, ONE EMAIL FIELD: THE KEYBOARD RISE beside the scene as it stands, same film frames',
              [f'join {JOIN}; head {head()}; branch agent/c8s-email; draft tier; film only (email=one). Left: whole draft frame 1278 at 960 wide, uncut. All other pictures: cuts at real size.'])
    y0 = 41
    s.put(whole(tag, 1278, 960), 0, y0, 'draft 1278, whole frame at 960 wide')
    s.put(cut(tag, 1278, 30, 700, 480, 254), 960, y0, 'draft 1278, real size')
    s.put(cut('was', 1278, 30, 700, 480, 254), 960, y0 + 254 + BAND, 'AS IT STANDS 1278, real size', WAS)
    y1 = y0 + 540 + BAND
    s.put(cut(tag, 1254, 30, 730, 480, 180), 0, y1, 'draft 1254, real size')
    s.put(cut('was', 1254, 30, 730, 480, 180), 480, y1, 'AS IT STANDS 1254, real size', WAS)
    s.put(cut(tag, 1302, 1410, 730, 480, 180), 960, y1, 'draft 1302, real size: the seat, right end')
    s.save('email-E1b-rise-beside')

def tiles(name, title, items):
    # Eight slots of 480 x 270 under one line of header: 1920 x 598 = 1.148 megapixels. An item is a whole frame (tag, frame, label) or a list of real-size cuts that share a slot.
    im = Image.new('RGB', (1920, 26 + 2 * (270 + BAND)), PAPER)
    d = ImageDraw.Draw(im)
    d.text((8, 6), f'{title}   |   join {JOIN}; head {head()}; agent/c8s-email; draft tier (2 samples a frame); film only', font=BOLD, fill=INK)
    for i, item in enumerate(items):
        x = (i % 4) * 480
        y = 26 + (i // 4) * (270 + BAND)
        parts = item if isinstance(item, list) else [item]
        w = 480 // len(parts)
        for j, part in enumerate(parts):
            if len(part) == 3:
                tag, n, label = part
                pic = whole(tag, n, 480)
            else:
                tag, n, label, cx, cy = part
                pic = cut(tag, n, cx - w // 2, cy - 135, w, 270)
            tint = WAS if tag == 'was' else (214, 236, 214) if tag == 'approved' else NEW
            d.rectangle([x + j * w, y, x + (j + 1) * w - 1, y + BAND - 1], fill=tint)
            d.text((x + j * w + 4, y + 1), label, font=TEXT, fill=INK)
            im.paste(pic, (x + j * w, y + BAND))
    assert im.width * im.height <= 1_150_000
    path = f'out/work/{name}.png'
    im.save(path, optimize=True)
    print(f'email-sheet: {path} {im.width}x{im.height} = {im.width * im.height / 1e6:.3f} megapixels')

def rise_c(tag):
    d = lambda n: (tag, n, f'draft {n}')
    tiles('email-E1c-1-opening', 'E1c 1 of 4  THE RISE, no lean: the leaves part, 1218 to 1236 every third frame, whole frames at 480 wide; last tile as it stands',
          [d(n) for n in range(1218, 1237, 3)] + [('was', 1236, 'AS IT STANDS 1236')])
    tiles('email-E1c-2-climb', 'E1c 2 of 4  THE RISE, no lean: the climb, 1239, 1242, then 1248 to 1296 every twelfth, whole frames at 480 wide; last tile a cut at real size',
          [d(1239), d(1242), d(1248), d(1260), d(1272), d(1284), d(1296),
           [(tag, 1284, 'draft 1284 real size: proud, its shadow on the page', 1680, 800)]])
    ax, ay = ARROW
    tiles('email-E1c-3-seat', 'E1c 3 of 4  THE RISE, no lean: the seat on 1301, 1299 to 1311 every third frame, whole frames at 480 wide; the arrow at real size',
          [d(1299), d(1302), ('was', 1302, 'AS IT STANDS 1302'), d(1305), d(1308), d(1311),
           [(tag, 1246, '1246 real size', ax, ay), (tag, 1247, '1247 double take', ax, ay), (tag, 1253, '1253', ax, ay)],
           [(tag, 1300, '1300 real size', ax, ay), (tag, 1301, '1301 flinch', ax, ay), (tag, 1304, '1304', ax, ay)]])
    tiles('email-E1c-4-cuts', 'E1c 4 of 4  THE RISE, no lean: cuts at real size; the Enter key against the approved picture',
          [[(tag, 1227, 'draft 1227: the leaves, left end', 368, 890)],
           [(tag, 1236, 'draft 1236: lamp-lit in the well, right end', 1552, 890)],
           [(tag, 1248, 'draft 1248: the wall of the well, left end', 368, 900)],
           [(tag, 1302, 'draft 1302: seated one frame; 2 samples', 1552, 850)],
           [(tag, 1330, 'draft 1330: left plate and hatch', 300, 890)],
           [(tag, 1305, 'draft 1305: the dust, top rim', 1300, 760)],
           [(tag, 1330, 'draft 1330: right plate and hatch', 1640, 890)],
           [('was', 1330, 'AS IT STANDS 1330', 1523, 892), (tag, 1330, 'draft 1330', 1523, 892), ('approved', 0, 'APPROVED step1-fire', 1480, 846)]])

def rise_d(tag):
    d = lambda n: (tag, n, f'draft {n}')
    ax, ay = 262, 448
    tiles('email-E1d-1-seat', 'E1d 1 of 2  THE SEAT without smudges: the drop 1299 to 1301, grit 1303 to 1308, gone by 1320; whole frames at 480 wide; two cuts at real size',
          [d(1299), d(1300), d(1301), d(1303), d(1308), d(1320),
           [(tag, 1305, 'draft 1305 real size: grit and its shadows, top rim', 1500, 730)],
           [(tag, 1305, 'draft 1305 real size: left end', 250, 880)]])
    tiles('email-E1d-2-arrow-well', 'E1d 2 of 2  THE ARROW at real size (the look 1242 to 1250, the hop 1301 to 1314) and THE WELL (lining, rails, both end walls)',
          [[(tag, n, f'{n}', ax, ay) for n in (1242, 1244, 1245)],
           [(tag, n, f'{n}', ax, ay) for n in (1246, 1247, 1250)],
           [(tag, n, f'{n}', ax, ay) for n in (1301, 1303, 1305)],
           [(tag, n, f'{n}', ax, ay) for n in (1307, 1309, 1314)],
           d(1236), d(1248),
           [(tag, 1236, '1236 real size: left wall', 248, 890), (tag, 1236, '1236 real size: right wall', 1672, 890)],
           [(tag, 1248, 'draft 1248 real size: far wall and rails', 960, 945)]])

def turret_e(tag):
    d = lambda n: (tag, n, f'draft {n}')
    tiles('email-E2-1-entrance', 'E2 1 of 3  THE TURRET ENTRANCE, 1362 to 1458: lamp, doors, climb, barrel, find; whole frames at 480 wide; last tile as it stands',
          [d(1362), d(1380), d(1398), d(1416), d(1434), d(1446), d(1458), ('was', 1380, 'AS IT STANDS 1380')])
    tiles('email-E2-2-left', 'E2 2 of 3  THE LEFT TURRET at real size: the hatch as a lid, the climb, the barrel',
          [[(tag, n, f'draft {n}', 228, 892), (tag, m, f'draft {m}', 228, 892)] for n, m in ((1368, 1380), (1386, 1392), (1398, 1410), (1422, 1434), (1446, 1458), (1476, 1494), (1500, 1502))]
          + [[('was', 1380, 'AS IT STANDS 1380', 228, 892), ('was', 1400, 'AS IT STANDS 1400', 228, 892)]])
    tiles('email-E2-3-shot', 'E2 3 of 3  ONE SHOT, fired on 1500: whole frames at 480 wide and the blast at real size',
          [d(1500), d(1512), d(1530), d(1542),
           [(tag, 1502, 'draft 1502 real size: muzzle, sparks, recoil', 330, 892)],
           [(tag, 1518, 'draft 1518 real size: the blast under way', 430, 892)],
           [(tag, 1542, 'draft 1542 real size', 660, 892)],
           [('was', 1400, 'AS IT STANDS 1400 real size', 330, 892)]])

def seat_8(tag):
    r = tag + '-r8'
    tiles('email-E1d-3-seat-8-samples', 'E1d 3 of 3  FRAME 1302, one frame after the seat: the draft tier (2 samples) beside the REVIEW tier (8 samples); the film is 24',
          [[(tag, 1302, 'draft 1302, 2 samples, real size', 1552, 850)], [(r, 1302, 'REVIEW 1302, 8 samples, real size', 1552, 850)],
           [(tag, 1302, 'draft 1302, 2 samples, real size', 600, 850)], [(r, 1302, 'REVIEW 1302, 8 samples, real size', 600, 850)],
           (tag, 1302, 'draft 1302, 2 samples'), (r, 1302, 'REVIEW 1302, 8 samples'),
           [(tag, 1302, 'draft 1302, 2 samples, real size', 300, 760)], [(r, 1302, 'REVIEW 1302, 8 samples, real size', 300, 760)]])

# What is shown as it stood (grey label): the film at the join, and the draft before the fire was written out
OLD = ('was', 'p-m', 'q-l', 'u-f', 'u-n', 'u-u', 'u-y')

def page(name, title, lines, big, right, bottom, low=170):
    # One whole frame at 960 wide, uncut, with real-size cuts beside it (480 wide, sharing the height) and under it (`low` high). An item is (tag, frame, label, x, y, w) for a cut whose upper left corner is (x, y), or (tag, frame, label) for a whole frame fitted to its place.
    s = Sheet(1440, 26 + len(lines) * 15 + BAND + 540 + BAND + low, title, lines)
    y0 = s.top
    s.put(whole(big[0], big[1], 960), 0, y0, big[2])
    tall = (540 + BAND) // len(right) - BAND
    for i, it in enumerate(right):
        parts = it if isinstance(it, list) else [it]
        w = 480 // len(parts)
        for j, (tag, n, label, x, y) in enumerate(parts):
            s.put(cut(tag, n, x, y, w, tall), 960 + j * w, y0 + i * (tall + BAND), label, WAS if tag in OLD else NEW)
    x = 0
    y1 = y0 + BAND + 540
    for it in bottom:
        if len(it) == 3:
            pic = whole(it[0], it[1], low * 16 // 9)
        else:
            pic = cut(it[0], it[1], it[3], it[4], it[5], low)
        s.put(pic, x, y1, it[2], WAS if it[0] in OLD else NEW)
        x += pic.width
    assert x <= 1440, x
    s.save(name)

def slab(tag):
    base = f'join {JOIN}; head {head()}; branch agent/c8s-email; draft tier (2 samples a frame, so a thrown frame doubles); film only (email=one)'
    page('email-E3-1-slab-lands', 'E3 1 of 3  THE ONE SLAB LANDS (change note 012 items 9 and 10): Enter 1872, shadow 1877, landing 1920, turrets blown 1923 and 1927',
         [base, 'Left: whole draft frame 1922 at 960 wide, uncut. Right and below: cuts at real size. Last tile below: as it stands on the same frame (three fields, no slab at this time).'],
         (tag, 1922, 'draft 1922, whole frame at 960 wide: two frames after the landing'),
         [(tag, 1920, 'draft 1920 real size: the landing frame', 560, 740),
          [(tag, 1925, 'draft 1925: left turret, blown 1923', 108, 762), (tag, 1929, 'draft 1929: right turret, blown 1927', 1572, 762)]],
         [(tag, 1914, 'draft 1914 real size: its shadow on the keys, six frames before it lands', 516, 770, 569), (tag, 1924, 'draft 1924 real size: caps thrown, four frames after', 516, 770, 569), ('was', 1924, 'AS IT STANDS 1924')])
    page('email-E3-2-slab-left', 'E3 2 of 3  WHAT THE SLAB LEAVES, frame 1980 (1 s after the landing): Backspace, M and Enter whole; both turrets wrecked; the ground cracked; the words clear',
         [base, 'Left: whole draft frame 1980 at 960 wide, uncut. Right and below: cuts of 1980 at real size. Last tile below: as it stands on the same frame.'],
         (tag, 1980, 'draft 1980, whole frame at 960 wide'),
         [(tag, 1980, 'draft 1980 real size: Backspace, M, Enter whole', 1180, 734),
          [(tag, 1980, 'draft 1980: left turret', 108, 762), (tag, 1980, 'draft 1980: right turret', 1572, 762)]],
         [(tag, 1980, 'draft 1980 real size: the note line, the cracks stop short of it', 380, 580, 560), (tag, 1980, 'draft 1980 real size: the slab in the deck', 560, 770, 560), ('was', 1980, 'AS IT STANDS 1980')])
    frames = [1902, 1914] + list(range(1918, 1931)) + [1934, 1940, 1962]
    s = Sheet(1440, 41 + 3 * (135 + BAND) + BAND + 240, 'E3 3 of 3  THE SLAB, the run: 1902, 1914, every frame 1918 to 1930, then 1934, 1940, 1962; whole frames, uncut, at 240 wide',
              [base + '. Lower row: cuts at real size.'])
    for i, n in enumerate(frames):
        s.put(whole(tag, n, 240), (i % 6) * 240, s.top + (i // 6) * (135 + BAND), f'draft {n}')
    y1 = s.top + 3 * (135 + BAND)
    s.put(cut(tag, 1921, 900, 580, 480, 240), 0, y1, 'draft 1921 real size: the arrow clear of the slab, one frame after it lands')
    s.put(cut(tag, 1926, 820, 560, 480, 240), 480, y1, 'draft 1926 real size: caps in the air, the cracks run')
    s.put(cut(tag, 1962, 60, 560, 480, 240), 960, y1, 'draft 1962 real size: page, caps come to rest')
    s.save('email-E3-3-slab-run')

def grit(tag):
    base = f'join {JOIN}; head {head()}; branch agent/c8s-email; draft tier (2 samples a frame); film only (email=one)'
    page('email-E1e-1-grit', 'E1e 1 of 2  THE SEAT, THE GRIT: 96 broken bits in four bursts (three corners and the middle of the long side), frames 1303, 1305, 1308',
         [base, 'Left: whole draft frame 1305 at 960 wide, uncut. Right and below: cuts at real size, the corner and the rim. Last tile below: as it stands one frame after the seat frame of this draft.'],
         (tag, 1305, 'draft 1305, whole frame at 960 wide'),
         [(tag, 1305, 'draft 1305 real size: the left corner', 10, 580), (tag, 1305, 'draft 1305 real size: the rim, the middle of the long side', 720, 580)],
         [(tag, 1303, 'draft 1303: corner', 10, 610, 284), (tag, 1303, 'draft 1303: rim', 820, 610, 284), (tag, 1308, 'draft 1308: corner', 10, 610, 284), (tag, 1308, 'draft 1308: rim', 820, 610, 284), ('was', 1302, 'AS IT STANDS 1302')])

def arrow(tag):
    s = Sheet(1440, 41 + BAND + 351 + BAND + 370, 'E1e 2 of 2  THE ARROW STARTS BACK from the opening page: he snaps upright and backs 26 px up the page over four frames, holds, eases back; the body is not touched',
              [f'join {JOIN}; head {head()}; branch agent/c8s-email; draft tier; film only (email=one). Upper row: whole frames at 624 wide, uncut. Lower row: real-size cuts, x 142 to 382, y 390 to 760, the rim of the well at the foot.'])
    s.put(whole(tag, 1250, 624), 0, s.top, 'draft 1250, whole frame at 624 wide')
    s.put(whole('was', 1248, 624), 624, s.top, 'AS IT STANDS 1248, whole frame at 624 wide', WAS)
    s.put(cut('was', 1248, 166, 250, 192, 351), 1248, s.top, 'AS IT STANDS 1248 real size', WAS)
    y1 = s.top + BAND + 351
    for i, n in enumerate((1242, 1244, 1246, 1248, 1250, 1262)):
        s.put(cut(tag, n, 142, 390, 240, 370), i * 240, y1, f'draft {n}')
    s.save('email-E1e-2-arrow')

def half(tag, n, x, y, w, h):
    # A cut at the scale of the frame at 960 wide: (x, y) is its upper left corner in the frame at 1920, w and h its size on the sheet.
    return frame(tag, n).crop((x, y, x + 2 * w, y + 2 * h)).resize((w, h), Image.LANCZOS)

def hit_d(tag):
    # The Builder's order of 12:04 AM MT December 2: the hit is on 1672 (the blast's shown speed, way B); every frame 1668 to 1686.
    # How far the arrow's own place is from where it stood on 1671, px at 1920, read from the scene's own run (not from the picture: the burst and the sparks lie over him)
    FAR = {1673: 60, 1674: 60, 1675: 60, 1676: 60, 1677: 61, 1678: 69, 1679: 81, 1680: 94, 1681: 106, 1682: 113, 1683: 114, 1684: 115, 1685: 115, 1686: 115}
    lines = [BASE() + '. Drawn in rising order of frames in one run.',
             'The Builder ruled the blast\'s shown speed (520 px a second) so that every blast lands on its aim and 7 frames sooner: the hit on the arrow is on 1672 (was 1679). Events of this state, MEASURED: bolt-hit, bolt-hit-cursor and sizzle on 1672;',
             'bolt-fire of the next blast on 1679 as before; no step of the arrow between 1672 and 1746 (the scene\'s throw now starts with the hit, so the extra step on 1682 that I reported is gone). 0 problems of the cut.',
             'BELOW THE BAR, as the critic ruled it on 1679 to 1700: he is moved 60 px inside one frame (1673), stands four frames, then slides 55 px more and lies as one picture. The throw (arc, turn, bounce, slide) waits on the patch of src/cursor, due 10:00 AM MT.']
    s = Sheet(1600, 26 + len(lines) * 15 + 4 * (130 + BAND), 'E4d 1 of 2  THE HIT on its new frames: every frame 1668 to 1686 at the scale of the frame at 960 wide: x 560 to 1200, y 820 to 1080', lines)
    for i, n in enumerate(range(1668, 1687)):
        s.put(half(tag, n, 560, 820, 320, 130), (i % 5) * 320, s.top + (i // 5) * (130 + BAND), f'draft {n}' + (' the hit' if n == 1672 else ''))
    s.save('email-E4d-1-hit-960')
    grid('email-E4d-2-hit-real', 'E4d 2 of 2  THE HIT on its new frames: every frame 1668 to 1686 at real size: cuts x 640 to 880, y 905 to 1055',
         [BASE() + '. Drawn in rising order of frames in one run.',
          'Over each cut from 1673: how far his own place is from where he stood on 1671 (px at 1920, MEASURED in the scene\'s own run, not on the picture: the burst lies over him).',
          'My own faults here: on 1672 he is a pale shape in the glare; the sparks of the burst hang about the scorch and hardly travel (the critic\'s point, open); the keys\' light is ask (d), in work.'],
         [(tag, n, f'{n}' + (f'  {FAR[n]} px' if n in FAR else ''), 640, 905) for n in range(1668, 1687)], 240, 150, 7)

def grid(name, title, lines, cells, w, h, cols):
    # Cuts at real size, all of one size, row after row. A cell is (tag, frame, label, x, y) with (x, y) the cut's upper left corner, or (tag, frame, label) for a whole frame fitted to the cell.
    rows = (len(cells) + cols - 1) // cols
    s = Sheet(cols * w, 26 + len(lines) * 15 + rows * (h + BAND), title, lines)
    for i, c in enumerate(cells):
        pic = whole(c[0], c[1], w) if len(c) == 3 else cut(c[0], c[1], c[3], c[4], w, h)
        s.put(pic, (i % cols) * w, s.top + (i // cols) * (h + BAND), c[2], WAS if c[0] in OLD else NEW)
    s.save(name)

BASE = lambda: f'join {JOIN}; head {head()}; branch agent/c8s-email; draft tier (2 samples a frame); film only (email=one)'

def entrance(tag):
    d = lambda n: (tag, n, f'draft {n}')
    tiles('email-E2b-1-entrance', 'E2b 1 of 2  THE TURRET ENTRANCE again, 1362 to 1470: the right turret 8 frames behind the left; whole frames at 480 wide; last tile as it stands',
          [d(1362), d(1374), d(1386), d(1398), d(1416), d(1440), d(1470), ('was', 1380, 'AS IT STANDS 1380')])
    fr = [1362, 1366, 1370, 1374, 1378, 1382, 1386, 1390, 1394, 1398]
    cells = [(tag, n, f'left {n}', 156, 810) for n in fr] + [(tag, n, f'right {n}', 1620, 810) for n in fr] + [(tag, n, f'left {n}', 156, 810) for n in (1404, 1416, 1428, 1440, 1452)] + [(tag, n, f'right {n}', 1620, 810) for n in (1404, 1416, 1428, 1440, 1452)] + [(tag, n, f'recoil {n}', 196, 810) for n in range(1499, 1509)]
    grid('email-E2b-2-turrets', 'E2b 2 of 2  BOTH TURRETS at real size: the lamp is the ring alone and blinks; the doors part over a black gap; the climb; and the recoil, every frame 1499 to 1508',
         [BASE(), 'Rows 1 and 2: left and right turret, 1362 to 1398 every fourth frame. Row 3: both, 1404 to 1452 every twelfth. Row 4: the left muzzle on every frame 1499 to 1508 (fired on 1500).'], cells, 144, 164, 10)

def shot(tag):
    a, b, f0, f1 = (311, 902), (835, 968), 1679, 1740
    cells = []
    for n in range(1678, 1750):
        u = min(1, max(0, (n - f0) / (f1 - f0)))
        x = a[0] + (b[0] - a[0]) * u
        y = a[1] + (b[1] - a[1]) * u
        cells.append((tag, n, f'{n}', int(x) - 110, int(y) - 40))
    grid('email-E4-1-one-blast', 'E4 1 of 2  ONE BLAST from muzzle to mark at real size, every frame 1678 to 1749: fired 1679 by the left turret, lands 1740 on the C key',
         [BASE() + '. Each cut is 160 by 64 px and follows the blast. A teardrop, fat in front, at the speed that stands (about 530 px a second).'], cells, 160, 64, 9)
    d = lambda n: (tag, n, f'draft {n}: two blasts in the air')
    tiles('email-E4-2-blasts', 'E4 2 of 2  TWO BLASTS IN THE AIR, from both turrets, out of step (1595, 1609, 1623), whole frames at 480 wide; the landing at real size',
          [d(1595), d(1609), d(1623), ('was', 1400, 'AS IT STANDS 1400'),
           [(tag, 1611, 'draft 1611: a blast over the keys, the light on them', 1100, 890)],
           [(tag, 1740, '1740 lands', 835, 930), (tag, 1742, '1742', 835, 930), (tag, 1745, '1745', 835, 930)],
           [(tag, 1748, '1748', 835, 930), (tag, 1752, '1752: 12 frames on', 835, 930), (tag, 1756, '1756', 835, 930)],
           [(tag, 1502, 'draft 1502: muzzle flash, recoil', 330, 892)]])

def typing(tag):
    d = lambda n, t: (tag, n, f'draft {n}: {t}')
    tiles('email-E5-1-under-fire', 'E5 1 of 2  TYPING UNDER FIRE (note 012 items 7 and 8): slow keys and dodging, a hit on 1679, then the run; whole frames at 480 wide',
          [d(1544, 'the first blast goes over him'), d(1608, 'two in the air'), d(1680, 'hit, one frame on'), d(1700, 'singed'),
           d(1744, 'off the key as the next lands'), d(1784, 'the run'), d(1856, 'the run'), ('was', 1700, 'AS IT STANDS 1700')])
    tiles('email-E5-2-under-fire-cuts', 'E5 2 of 2  TYPING UNDER FIRE at real size: the duck, the hit, the run, the field as typed',
          [[(tag, 1536, 'draft 1536: the first blast comes', 720, 930), (tag, 1552, 'draft 1552: the duck', 720, 930)],
           [(tag, 1678, 'draft 1678', 835, 950), (tag, 1680, 'draft 1680: hit', 835, 950)],
           [(tag, 1684, 'draft 1684', 835, 950), (tag, 1696, 'draft 1696', 835, 950)],
           [(tag, 1744, 'draft 1744: he steps off C, the blast lands', 835, 950)],
           [(tag, 1800, 'draft 1800: the run, real size', 900, 900)],
           [(tag, 1856, 'draft 1856: the run, real size', 1300, 900)],
           [(tag, 1864, 'draft 1864: the field', 340, 470)],
           [(tag, 1872, 'draft 1872: Enter, the field reads .con', 340, 470)]])

def fix(tag):
    d = lambda n, t: (tag, n, f'draft {n}: {t}')
    tiles('email-E6-1-fix', 'E6 1 of 2  THE FIX (note 012 item 11): Backspace 2113, M 2156, Enter 2204, then the line under the field; whole frames at 480 wide',
          [d(2100, 'he walks to Backspace'), d(2113, 'Backspace down'), d(2118, 'the n is gone'), d(2156, 'M down'), d(2160, '.com'), d(2204, 'Enter down'), d(2209, 'accepted'), ('was', 2156, 'AS IT STANDS 2156')])
    tiles('email-E6-2-fix-cuts', 'E6 2 of 2  THE FIX at real size: each of the three keys pressed, whole; the field; the line shown after the Enter',
          [[(tag, 2113, 'draft 2113: Backspace down', 1440, 800)],
           [(tag, 2156, 'draft 2156: M down', 1230, 930)],
           [(tag, 2204, 'draft 2204: Enter down', 1500, 880)],
           [(tag, 2112, 'draft 2112: .con', 340, 470)],
           [(tag, 2118, 'draft 2118: .co', 340, 470)],
           [(tag, 2160, 'draft 2160: .com', 340, 470)],
           [(tag, 2213, 'draft 2213: the last frame of the scene', 340, 500)],
           [(tag, 2213, 'draft 2213: what the slab left, as the scene ends', 800, 900)]])

def slab_b(tag):
    # The critic's ask of 02:49Z: every frame 1916 to 1932 as real-size cuts round the slab, one whole 1980 at 960, the cracks at real size.
    cx, cy = 560, 746
    for part, frames in ((1, list(range(1916, 1925))), (2, list(range(1925, 1933)) + [1934])):
        grid(f'email-E3b-{part}-slab-every-frame', f'E3b {part} of 4  THE ONE SLAB, EVERY FRAME {frames[0]} to {frames[-2] if part == 2 else frames[-1]}{" and 1934" if part == 2 else ""}: real-size cuts round the slab, x {cx} to {cx + 480}, y {cy} to {cy + 224} (landing 1920; turrets blown 1923 and 1927, outside these cuts)',
             [BASE()], [(tag, n, f'draft {n}', cx, cy) for n in frames], 480, 224, 3)
    page('email-E3b-3-slab-left', 'E3b 3 of 4  WHAT THE SLAB LEAVES, frame 1980 (1 s after the landing): the cracks at real size, the seat, both wrecks with their smoke',
         [BASE(), 'Left: whole draft frame 1980 at 960 wide, uncut. Right and below: cuts of 1980 at real size.'],
         (tag, 1980, 'draft 1980, whole frame at 960 wide'),
         [(tag, 1980, 'draft 1980 real size: the cracks over the upper rim', 700, 500), (tag, 1980, 'draft 1980 real size: the seat, Backspace, M, Enter', 1060, 760)],
         [(tag, 1980, 'draft 1980 real size: the cracks at the left end', 0, 760, 420), (tag, 1980, 'draft 1980 real size: the slab in its seat', 540, 760, 520), (tag, 1980, 'draft 1980 real size: the note line', 300, 590, 500)])
    grid('email-E3b-4-turret-blasts', 'E3b 4 of 4  THE TURRETS BLOWN (left 1923, right 1927) and the smoke over the left wreck: real-size cuts x 84 to 372, y 580 to 960',
         [BASE()], [(tag, n, f'draft {n}', 84, 580) for n in (1923, 1924, 1925, 1926, 1928, 1934, 1940, 1962)], 288, 380, 4)

def arrow_b(tag):
    # Every frame 1216 to 1240 at real size, his centre measured on the picture by pipeline/c8s/email-arrow.py; the jump is measured from the end of his tap on 1219.
    import re, math
    out = subprocess.run(['python3', 'pipeline/c8s/email-arrow.py', tag, '1216', '1240'], capture_output=True, text=True).stdout
    at = {int(l.split()[0]): tuple(float(v) for v in re.search(r'centre\s+([\d.]+),\s+([\d.]+)', l).groups()) for l in out.splitlines() if 'centre' in l}
    x0, y0 = at[1219]
    far = lambda n: math.hypot(at[n][0] - x0, at[n][1] - y0)
    cells = [(tag, n, f'{n}  {at[n][0]:.0f}, {at[n][1]:.0f}' + ('  tap' if n == 1219 else f'  {far(n):.0f} px' if n > 1219 else ''), 180, 380) for n in range(1216, 1241)]
    peak = max(range(1220, 1241), key=far)
    grid('email-E1f-arrow-jump', 'E1f  THE ARROW JUMPS AWAY FROM THE OPENING WELL (it opens on 1218): every frame 1216 to 1240, real-size cuts x 180 to 340, y 380 to 580',
         [BASE() + '.', 'Over each cut: frame, his centre in px at 1920 (MEASURED: the middle of the box round his black outline), and how far he is from where his tap ended on 1219.',
          f'MEASURED: {far(1222):.0f} px from the tap\'s end within 3 frames (1222); furthest {far(peak):.0f} px on {peak}; at rest {far(1240):.0f} px on 1240. His tip stays up: the look down at the deck is the acting helper\'s (src/cursor is not touched).'],
         cells, 160, 200, 9)


def pair(name, title, lines, tag, a, b):
    # Two whole frames at 960 wide, uncut, side by side.
    s = Sheet(1920, 26 + len(lines) * 15 + BAND + 540, title, lines)
    s.put(whole(tag, a, 960), 0, s.top, f'draft {a}, whole frame at 960 wide')
    s.put(whole(tag, b, 960), 960, s.top, f'draft {b}, whole frame at 960 wide')
    s.save(name)

def jolt(tag, frames):
    # MEASURED on the pictures: where the upper left corner of the page's title stands on each frame, in px at 1920.
    import numpy as np
    out = {}
    for n in frames:
        g = np.asarray(frame(tag, n).convert('L')).astype(int)[60:130, 100:500]
        ys, xs = np.where(g < 90)
        out[n] = (int(xs.min()) + 100, int(ys.min()) + 60)
    return out

def slab_c(tag):
    # The critic's ruling of 03:40Z on E3b: the hit over three frames with 1919 to 1923 whole at 960, the seat, the turret blast, the cracks.
    at = jolt(tag, range(1919, 1924))
    moved = ', '.join(f'{n}: {at[n][0] - at[1919][0]:+d}, {at[n][1] - at[1919][1]:+d}' for n in range(1920, 1924))
    pair('email-E3c-1-hit-1919-1920', 'E3c 1 of 8  THE HIT OVER THREE FRAMES: 1919 the slab above the caps, 1920 its lower edge on them (whole frames, uncut)', [BASE()], tag, 1919, 1920)
    pair('email-E3c-2-hit-1921-1922', 'E3c 2 of 8  THE HIT OVER THREE FRAMES: 1921 seated, the caps under it gone, dust and the flash, the page jolted; 1922 the caps fly (whole frames, uncut)',
         [BASE() + f'. MEASURED on these pictures, the upper left corner of the title against 1919, px at 1920 (x, y): {moved}.'], tag, 1921, 1922)
    grid('email-E3c-3-hit-cuts', 'E3c 3 of 8  THE HIT, every frame 1919 to 1924: real-size cuts x 500 to 1100, y 730 to 994. Whole frame 1923 at 960 is on sheet 5.',
         [BASE(), f'The jolt, MEASURED (title corner against 1919, x, y): {moved}.'], [(tag, n, f'draft {n}', 500, 730) for n in range(1919, 1925)], 600, 264, 2)
    page('email-E3c-4-seat', 'E3c 4 of 8  THE SEAT at 1980: torn edge, neighbours cracked and shoved, crushed pieces at the slab, a dent line; Backspace, M, Enter whole',
         [BASE() + '. Left: 1980 whole at 960. Others: cuts of 1980 at real size.'],
         (tag, 1980, 'draft 1980, whole frame at 960 wide'),
         [(tag, 1980, 'the left end of the seat', 540, 772), (tag, 1980, 'the right end of the seat', 780, 772)],
         [(tag, 1980, 'the upper edge and the row above', 560, 726, 520), (tag, 1980, 'Backspace and Enter', 1320, 742, 300), (tag, 1980, 'M', 1100, 880, 300), (tag, 1980, 'the note line', 90, 600, 320)], low=180)
    for part, name, x, frames in ((5, 'left', 0, (1923, 1924, 1925, 1926, 1928, 1930, 1934, 1962)), (6, 'right', 1580, (1927, 1928, 1929, 1930, 1932, 1934, 1940, 1962))):
        grid(f'email-E3c-{part}-turret-{name}', f'E3c {part} of 8  THE {name.upper()} TURRET BLOWN ({frames[0]}): real-size cuts x {x} to {x + 340}, y 722 to 1062',
             [BASE(), 'The smoke is a cloud blown outward off the side of the page, not a column: a column would lie over the small line of the page (the Builder ruled that this stands).'], [(tag, n, f'draft {n}', x, 722) for n in frames], 340, 340, 4)
    page('email-E3c-7-cracks', 'E3c 7 of 8  THE CRACKS at 1962: roots, forks, the two lifted wedges of page',
         [BASE() + '. Left: 1962 whole at 960. Others: cuts of 1962 at real size.'],
         (tag, 1962, 'draft 1962, whole frame at 960 wide'),
         [(tag, 1962, 'the roots at the upper rim, left', 800, 500), (tag, 1962, 'the roots at the upper rim, right', 1180, 500)],
         [(tag, 1962, 'the left end of the deck', 0, 740, 360), (tag, 1962, 'the right end of the deck', 1560, 880, 360), (tag, 1962, 'the wedge', 840, 590, 360), (tag, 1962, 'the wedge', 1200, 600, 360)], low=180)
    pair('email-E3c-8-after', 'E3c 8 of 8  WHAT IS LEFT: 1923 (the left turret blown) and 2030, where every cap has come to rest (whole frames, uncut)',
         [BASE() + '. MEASURED (email-rest.mjs; 1962, 2030, 2200): of 13 caps and halves, 0 on the field, the note line, Backspace, M, Enter, a turret plate or a standing legend.'], tag, 1923, 2030)


def slab_d(tag):
    # The critic's ruling of 05:03Z on E3c, asks (g) to (m): the smoke, the sparks, the wreck, the cracks, the seat, the thrown caps, the arrow at rest.
    old = 'one-t'
    T = 'E3d'
    grid(f'email-{T}-1-smoke', f'{T} 1 of 7  (g) THE SMOKE of the left turret (blown 1923): real-size cuts x 0 to 340, y 722 to 1062. Upper row: as sent in E3c. Lower row: now.',
         [BASE(), 'The cloud keeps its place (blown outward off the page, clear of the small line; the Builder ruled that this stands). 1946 was not drawn for E3c: 1940 stands in for it there.'],
         [(old, 1934, 'E3c 1934', 0, 722), (old, 1940, 'E3c 1940', 0, 722), (old, 1962, 'E3c 1962', 0, 722), (old, 2030, 'E3c 2030', 0, 722), (tag, 1934, 'draft 1934', 0, 722), (tag, 1946, 'draft 1946', 0, 722), (tag, 1962, 'draft 1962', 0, 722), (tag, 2030, 'draft 2030', 0, 722)], 340, 340, 4)
    grid(f'email-{T}-2-blast', f'{T} 2 of 7  (h) THE SPARKS and (i) THE BARREL LEAVING, left turret, every frame 1923 to 1930: real-size cuts x 0 to 340, y 722 to 1062',
         [BASE()], [(tag, n, f'draft {n}', 0, 722) for n in range(1923, 1931)], 340, 340, 4)
    grid(f'email-{T}-3-wreck', f'{T} 3 of 7  (i) THE WRECK at rest, 1980: real-size cuts 340 by 340. Left pair: the left turret, E3c and now. Right pair: the right turret, E3c and now.',
         [BASE()], [(old, 1980, 'E3c 1980, left turret', 0, 722), (tag, 1980, 'draft 1980, left turret', 0, 722), (old, 1980, 'E3c 1980, right turret', 1580, 722), (tag, 1980, 'draft 1980, right turret', 1580, 722)], 340, 340, 4)
    page(f'email-{T}-4-cracks', f'{T} 4 of 7  (j) THE CRACKS at 1962: a gap going down, a lip on the lifted side only, uneven, ending in a hair; the two wedges lifted',
         [BASE() + '. Left: 1962 whole at 960. Others: cuts of 1962 at real size.'],
         (tag, 1962, 'draft 1962, whole frame at 960 wide'),
         [(tag, 1962, 'one root at real size (upper rim, x 800 to 1280)', 800, 470)],
         [(tag, 1962, 'the wedge, left', 800, 590, 360), (tag, 1962, 'the wedge, right', 1200, 600, 360), (old, 1962, 'E3c: the same root', 800, 560, 360), (tag, 1962, 'the right end of the deck', 1560, 880, 360)], low=180)
    page(f'email-{T}-5-seat', f'{T} 5 of 7  (k) THE SEAT at 1980: no frill; four crushed pieces of caps at the slab; 4, 6, X, V driven down and tipped; breaks that stop at the cap\'s edge',
         [BASE() + '. Left: 1980 whole at 960. Others: cuts of 1980 at real size.'],
         (tag, 1980, 'draft 1980, whole frame at 960 wide'),
         [(tag, 1980, 'the left end of the seat', 540, 772), (tag, 1980, 'the right end of the seat', 780, 772)],
         [(tag, 1980, 'the upper edge and the row above', 560, 726, 520), (old, 1980, 'E3c: the same', 560, 726, 520), (tag, 1980, 'Backspace and Enter', 1320, 742, 200), (tag, 1980, 'M', 1140, 880, 200)], low=180)
    grid(f'email-{T}-6-caps', f'{T} 6 of 7  (l) THE THROWN CAPS, every frame 1921 to 1926: real-size cuts x 480 to 1120, y 700 to 964',
         [BASE()], [(tag, n, f'draft {n}', 480, 700) for n in range(1921, 1927)], 640, 264, 2)
    page(f'email-{T}-7-arrow', f'{T} 7 of 7  (m) THE ARROW AT REST from 1962: on plain page, clear of every crack, whole (he no longer stands half behind the deck\'s rim)',
         [BASE() + '. Left: 1962 whole at 960. Others: cuts at real size.'],
         (tag, 1962, 'draft 1962, whole frame at 960 wide'),
         [(tag, 1962, 'draft 1962, x 980 to 1460', 980, 480), (tag, 1980, 'draft 1980, x 980 to 1460', 980, 480)],
         [(tag, 1946, 'draft 1946', 980, 540, 360), (tag, 2000, 'draft 2000', 980, 540, 360), (old, 1962, 'E3c 1962: as it stood', 900, 560, 360), (tag, 2030, 'draft 2030: on the deck', 900, 660, 360)], low=180)


def hit_b(tag):
    # (h) The hit: every frame 1672 to 1700, him whole, with his centre MEASURED on the picture.
    import re, math
    out = subprocess.run(['python3', 'pipeline/c8s/email-arrow.py', tag, '1672', '1700', '600', '880', '920', '1075'], capture_output=True, text=True).stdout
    at = {int(l.split()[0]): tuple(float(v) for v in re.search(r'centre\s+([\d.]+),\s+([\d.]+)', l).groups()) for l in out.splitlines() if 'centre' in l}
    x0, y0 = at[1678]
    far = lambda n: math.hypot(at[n][0] - x0, at[n][1] - y0)
    grid('email-E4b-4-hit', 'E4b 4 of 7  THE HIT (h): every frame 1673 to 1700, him whole: real-size cuts x 670 to 870, y 905 to 1055. The blast reaches him on 1679.',
         [BASE(), 'Asked: thrown 60 px or more off his key over 3 to 4 frames, turns, lands, lies a beat.', 'Over each cut from 1680: how far his centre is from where he stood on 1678 (MEASURED, px at 1920; 1679 cannot be measured, the burst is over him).',
          f'MEASURED: {far(1680):.0f} px on 1680, {far(1684):.0f} px on 1684, {far(1700):.0f} px on 1700. His turn in the air and how long he lies are the cursor code (src/cursor), not touched by me; the throw and where he lands are the scene\'s.'],
         [(tag, n, f'{n}' + (f'  {far(n):.0f} px' if n >= 1680 else ''), 670, 905) for n in range(1673, 1701)], 200, 150, 7)


def shot_b(tag):
    # The critic's asks of 03:10Z on the shot: (d) head and sparks, (e) muzzle, (f) landing, (g) light, (h) hit, (i) duck, (j) lamp. One thing a sheet.
    grid('email-E4b-1-muzzle', 'E4b 1 of 7  THE MUZZLE (e): every frame 1499 to 1506, the left turret fires on 1500: real-size cuts x 110 to 590, y 772 to 1012',
         [BASE(), 'Asked: a flash of 2 to 3 frames, then gone; the barrel back 10 px or more on 1501 to 1503; a small grey puff after. No jet of fire standing at the muzzle.'],
         [(tag, n, f'draft {n}', 110, 772) for n in range(1499, 1507)], 480, 240, 2)
    grid('email-E4b-2-head', 'E4b 2 of 7  THE HEAD, ITS SPARKS AND ITS LIGHT ON THE KEYS (d, g): 1508, 1512, 1520 and 1540, 1548, 1556: real-size cuts x 240 to 840, y 800 to 1060',
         [BASE(), 'Asked: white only in the front third, a yellow and orange body, a darker red edge; sparks as short streaks of three sizes that fall behind; keys within about 120 px visibly warm.'],
         [(tag, n, f'draft {n}', 240, 800) for n in (1508, 1512, 1520, 1540, 1548, 1556)], 600, 260, 2)
    grid('email-E4b-3-landing', 'E4b 3 of 7  THE LANDING (f): every frame 1739 to 1756, the blast of 1679 lands on the C key: real-size cuts x 715 to 955, y 868 to 1068',
         [BASE(), 'Asked: a burst 80 to 100 px across for 3 to 4 frames, the key dipping, sparks thrown out, a scorch 40 px or more with smoke for a second.'],
         [(tag, n, f'draft {n}', 715, 868) for n in range(1739, 1757)], 240, 200, 6)
    hit_b('one-t' if tag == 'newest' else tag)
    grid('email-E4b-5-duck', 'E4b 5 of 7  THE DUCK (i): every frame 1540 to 1560, him whole: real-size cuts x 735 to 935, y 828 to 1028. The first blast goes over him.',
         [BASE()], [(tag, n, f'{n}', 735, 828) for n in range(1540, 1561)], 200, 200, 7)
    grid('email-E4b-6-lamp', 'E4b 6 of 7  THE LAMP (j): the left turret loads on 1458 and fires on 1500; every second frame 1458 to 1498: real-size cuts x 210 to 410, y 792 to 992',
         [BASE(), 'Asked: three slow pulses of 8 on and 8 off, or one steady swelling glow; dark inside the ring; the glow on the deck no wider than half a ring. Drawn: one steady swelling glow at the muzzle.'],
         [(tag, n, f'{n}', 210, 792) for n in range(1458, 1499, 2)], 200, 200, 7)
    pair('email-E4b-7-whole', 'E4b 7 of 7  THE SHOT, whole frames uncut: 1512 (the first blast on its way, one in the air) and 1742 (a landing)', [BASE()], tag, 1512, 1742)

def fix_b(tag):
    # The critic's asks of 03:10Z on the fix: (a) the slab does not leave as a field's slab does, (c) Backspace and M answer the press.
    grid('email-E6b-1-presses', 'E6b 1 of 3  THE FIX, THE PRESSES (c): Backspace on 2113, M on 2156, each on five frames: real-size cuts',
         [BASE(), 'Asked: the cap down 3 px or more for 3 frames or a lighter face; his tip beside the legend, not on it. Upper row: Backspace, x 1330 to 1618, y 716 to 836. Lower row: M, x 1090 to 1378, y 908 to 1028.'],
         [(tag, n, f'draft {n}', 1330, 716) for n in (2110, 2112, 2113, 2115, 2118)] + [(tag, n, f'draft {n}', 1090, 908) for n in (2153, 2155, 2156, 2158, 2161)], 288, 120, 5)
    pair('email-E6b-2-end', 'E6b 2 of 3  THE END OF THE SCENE (a): 2204 (Enter down) and 2212, the last frames of step 1 (whole frames, uncut)', [BASE() + '. The slab stays where it fell and goes down with the deck. 2214 on is not touched.'], tag, 2204, 2212)
    grid('email-E6b-3-end-run', 'E6b 3 of 3  THE END OF THE SCENE, the run: 2198 to 2240 every sixth frame, whole frames at 360 wide; the scene\'s own last frame is 2213',
         [BASE()], [(tag, n, f'draft {n}') for n in (2198, 2204, 2210, 2216, 2222, 2228, 2234, 2240)], 360, 203, 4)

def line_b(tag):
    # The line shown after the Enter of the fix, at real size (1920 wide), as the Builder ruled it is to be judged.
    grid('email-E6b-4-line', 'E6b 4  "Email accepted. Reluctantly." AT REAL SIZE (1920 wide): cuts of 2204 and 2212, x 960 to 1840, y 360 to 480',
         [BASE(), 'The line stands at the kit\'s helper size (the Builder ruled: it stays, and is judged at 1920 wide). The words are content/copy.json, unchanged.'],
         [(tag, 2204, 'draft 2204, real size', 960, 360), (tag, 2212, 'draft 2212, real size', 960, 360)], 880, 120, 1)

def grit_b(tag):
    page('email-E1g-grit', 'E1g  THE SEAT OF THE DECK, THE GRIT (1302 to 1330): pale bits at the corners, a low puff of dust along the rim, bits left lying',
         [BASE() + '. Left: 1304 whole at 960. Others: cuts at real size.'],
         (tag, 1304, 'draft 1304, whole frame at 960 wide'),
         [(tag, 1304, 'draft 1304: the left corner', 10, 580), (tag, 1304, 'draft 1304: the rim, the middle of the long side', 720, 580)],
         [(tag, 1302, '1302: corner', 10, 610, 240), (tag, 1306, '1306: corner', 10, 610, 240), (tag, 1310, '1310: corner', 10, 610, 240), (tag, 1316, '1316: corner', 10, 610, 240), (tag, 1330, '1330: corner', 10, 610, 240), (tag, 1330, '1330: rim', 820, 610, 240)], low=180)

def muzzle_c(tag):
    # The critic's ask (c) of 10:34 PM MST December 1: every frame 1499 to 1512, the puff to 1520, both turrets.
    grid('email-E4c-1-muzzle-left', 'E4c 1 of 2  THE MUZZLE (c), the left turret fires on 1500: every frame 1499 to 1512, then 1514 to 1520 every second: real-size cuts x 140 to 410, y 805 to 975',
         [BASE(), 'Asked: the head in front of the muzzle from its first frame, on the barrel\'s own line; no fire over the barrel after 1502; the barrel back 10 px or more along its length on 1501 to 1503, home by 1512;',
          'a grey puff of 20 to 30 px on 1503 to 1520 that rises and thins; the barrel\'s end dark steel with the glow inside the bore, no pink.',
          'Draft setting; the frames drawn in rising order in one run. MEASURED on frames 1540 and 1570 of this run: the head\'s front goes 260.0 px in 30 frames = 520.0 px a second (the ruled 520 to 535).',
          'STATED from the code: the barrel is 26 px back on 1500, 44 px back on 1501, and run out again over ten frames. My own faults: the puff is one round grey disc; the Caps Lock key is lit flat from edge to edge (ask d).'],
         [(tag, n, f'draft {n}', 140, 805) for n in list(range(1499, 1513)) + [1514, 1516, 1518, 1520]], 270, 170, 5)
    grid('email-E4c-2-muzzle-right', 'E4c 2 of 2  THE MUZZLE (c), the right turret fires on 1589: every frame 1588 to 1602: real-size cuts x 1510 to 1780, y 805 to 975',
         [BASE(), 'The same asks on the other turret. Draft setting; the frames drawn in rising order in the same run as sheet 1. The blast passes over the Enter key; its sparks are seen over the key on 1596 to 1602; no burn on the key on these frames.'],
         [(tag, n, f'draft {n}', 1510, 805) for n in range(1588, 1603)], 270, 170, 5)

def burst_c(tag):
    # The critic's ask (b): the burst lights the keys round it and that warmth falls back over 6 frames or more.
    grid('email-E4c-3-burst-light-hit', 'E4c 3  THE BURST LIGHTS THE KEYS (b), the hit on 1679: every frame 1678 to 1689: real-size cuts x 640 to 1000, y 850 to 1030',
         [BASE(), 'Asked: on 1679 to 1682 the keys within about 150 px warmer than the frame before, falling back over 6 frames or more.', BURST_LINES[0], BURST_LINES[2]],
         [(tag, n, f'draft {n}', 640, 850) for n in range(1678, 1690)], 360, 180, 4)
    grid('email-E4c-4-burst-light-landing', 'E4c 4  THE BURST LIGHTS THE KEYS (b), the landing on 1740: every frame 1739 to 1750: real-size cuts x 640 to 1000, y 850 to 1030',
         [BASE(), 'Asked: on 1741 to 1743 the keys within about 150 px warmer than the frame before, falling back over 6 frames or more.', BURST_LINES[1], BURST_LINES[2]],
         [(tag, n, f'draft {n}', 640, 850) for n in range(1739, 1751)], 360, 180, 4)

BURST_LINES = ['MEASURED on these frames, red less blue of a key\'s face (the higher the warmer): the X key (x 700 to 740, y 940 to 970), 65 px left of the hit: 41 on 1678, then 65, 58, 51, 46, 42, 39, 37 on 1679 to 1685, 28 on 1689.',
               'MEASURED on these frames, red less blue of a key\'s face (the higher the warmer): the V key (x 915 to 955, y 940 to 970), 100 px right of the landing: 49 on 1740, then 65, 58, 52, 47, 43, 40, 37 on 1741 to 1747, 31 on 1750.',
               'The warmth is one soft field 900 px across that dies over 0.13 s; it does not go off with the star. The hit itself (his throw) is not on this sheet: it waits on the cursor\'s owner.']

def plates_a(tag):
    # The critic's ask (j) of 10:57 PM MST: the floor breaks into plates. One whole frame at 960 and two cuts.
    page('email-E3e-1-plates', 'E3e 1  THE GROUND (j): the floor breaks into plates beside the deck; 1962 (at rest)',
         [BASE() + '. Left: 1962 whole at 960. Right and below: cuts at real size. Drawn in rising order of frames.',
          'Asked: two or three large pieces of page beside the deck\'s rim lifted or sunk 4 to 8 px with a lit and a shaded edge; breaks of 2 to 4 px that widen to 8 px or more at one or two places; no limb over 150 px without a change; chips.'],
         (tag, 1962, 'draft 1962, whole frame at 960 wide'),
         [(tag, 1962, 'draft 1962: left of the middle, x 760 to 1240, y 510 to 780', 760, 510), (tag, 1962, 'draft 1962: right of the middle, x 1210 to 1690, y 510 to 780', 1210, 510)],
         [(tag, 1962, '1962: the left end, x 0 to 480, y 730', 0, 730, 480), (tag, 1962, '1962: the right end, x 1440 to 1920, y 880', 1440, 880, 480), (tag, 2030, '2030: x 760 to 1240, y 570', 760, 570, 480)], low=160)

def tone(tag, n, x0, y0, x1, y1):
    # MEASURED on the picture: the mean grey level (0 to 255) of a box
    import numpy as np
    return float(np.asarray(frame(tag, n).convert('L')).astype(float)[y0:y1, x0:x1].mean())

def plates_b(tag, bare='p-k'):
    # The critic's six asks of 11:47 PM MST December 1 on E3e 1.
    d = tone(tag, 1962, 1380, 610, 1500, 700)
    pg = (tone(tag, 1962, 1250, 610, 1310, 700) + tone(tag, 1962, 1640, 720, 1700, 728)) / 2
    a = tone(tag, 1962, 810, 520, 850, 560)
    pa = tone(tag, 1962, 700, 520, 760, 560)
    b = tone(tag, 1962, 1000, 640, 1050, 700)
    pb = tone(tag, 1962, 1110, 640, 1160, 700)
    pair('email-E3f-1-plates-whole', 'E3f 1 of 2  THE GROUND, the critic\'s ask (f): 1962 and 2200 whole at 960 wide',
         [BASE() + '. Drawn in rising order of frames in one run. What I see as below the bar, and what changed, stands on sheet 2.'],
         tag, 1962, 2200)
    grid('email-E3f-2-plates-cuts', 'E3f 2 of 2  THE GROUND, asks (a) to (e): 1962 at real size; the two ends once with the wrecks\' smoke off',
         [BASE() + '. The two cuts of the ends are from a second run of the same state with the smoke switched off for the sheet only (the film never does); all else as sheet 1.',
          'BELOW THE BAR by my own eye: the lifted plates read as flat pale sheets with no grain or tilt of their own (the worst open fault of the ground); the thrown shade is on two sides only.',
          'Changed against E3e 1: no lobes; nine plates (five by the middle, two at each end); a wall on every edge; four far runs (were eight); the E cap wholly on one plate. The R cap is no longer thrown out: it stays under the slab. Rest check: 0 faults (nothing on the field,',
          'the line of words, Backspace, M or Enter). The arrow rests 96 px at 1920 (48 at 960) from the nearest break, the upper right corner of the sunk plate left of him (MEASURED from the scene\'s geometry).',
          '(a) Outlines of straight runs with 3 to 5 corners; areas from the scene\'s geometry: the largest plate 35,858 square px, its neighbours 17,888 and 2,418; right of the middle 29,592 and 7,410. No two alike side by side.',
          f'(b) A wall on every lifted or sunk edge as wide as the plate stands off the page (4 to 8 px), pale toward the light (upper left), dark on the far side with a soft shade of 20 to 40 px. MEASURED on 1962, grey levels: the plate right of the middle {d:.0f} against {pg:.0f} of the page beside it;',
          f'the lifted plate left of the middle {a:.0f} against {pa:.0f}; the sunk plate beside it {b:.0f} against {pb:.0f}.  (c) Four far runs of unlike length, each from 3 px to a hair with one gap and a chip.  (d) The E cap moved onto the large plate, clear of every break.'],
         [(tag, 1962, '1962: left of the middle, x 760 to 1240, y 490 to 790', 760, 490), (tag, 1962, '1962: right of the middle, x 1240 to 1720, y 490 to 790', 1240, 490),
          (bare, 1962, '1962, smoke off: the left end, x 0 to 480, y 700 to 1000', 0, 700), (bare, 1962, '1962, smoke off: the right end, x 1440 to 1920, y 780 to 1080', 1440, 780)], 480, 300, 4)

def seat_k(tag):
    # The critic's ask (k) of 10:57 PM MST December 1: the seat of the slab.
    page('email-E3f-3-seat', 'E3f 3  THE SEAT (k): where the slab lies; 1980 (the slab at rest)',
         [BASE() + '. Left: 1980 whole at 960. Right and below: cuts at real size. Drawn in rising order of frames in one run.',
          'Asked: the pit\'s edge uneven; 8 to 12 pieces of three sizes; 4, 6, X, V broken, not shaded; the hairlines on 5 and B out.',
          'BELOW THE BAR by my own eye: on 1962 and 1980 the X key carries a mottled brown patch (the fourth blast\'s burn cooling, gone by 2200); it reads as a stain, not a burn.'],
         (tag, 1980, 'draft 1980, whole frame at 960 wide'),
         [(tag, 1980, '1980: above the slab, x 560 to 1040, y 716', 560, 716), (tag, 1980, '1980: below the slab, x 560 to 1040, y 810', 560, 810)],
         [(tag, 1962, '1962: x 560 to 1040, y 880', 560, 880, 480), (tag, 2200, '2200: x 560 to 1040, y 716', 560, 716, 480), (tag, 2200, '2200: x 560 to 1040, y 880', 560, 880, 480)], low=150)

def puff_d(tag):
    # The critic's asks (a) to (d) of 12:03 AM MST December 2 on E4c 1 and 2: the puff, the star, the sparks, the Enter key.
    import numpy as np
    box = lambda t, n: np.asarray(frame(t, n).convert('RGB')).astype(float)[872:914, 1462:1578].reshape(-1, 3).mean(0)
    # 1588 is taken from the earlier run p-h: nothing drawn on that frame has changed since
    k0, k1 = box('p-h', 1588), box(tag, 1608)
    grid('email-E4e-1-puff-left', 'E4e 1 of 2  THE PUFF, THE STAR, THE SPARKS (asks a to c), the left turret fires on 1500: every frame 1500 to 1521: real-size cuts x 232 to 472, y 815 to 965',
         [BASE() + '. Drawn in rising order of frames in one run.',
          'Asked: (a) the puff born small at the muzzle on 1503 (about 12 px), two or three uneven lobes, growing to 35 to 45 px, half strength ten frames on, nothing by eighteen, within 15 px of the muzzle, never following the shot;',
          '(b) the star at half its size on its third frame (1502); (c) sparks thrown in a fan, each in flight three frames or more, gone within ten, none left lying on a key.',
          'STATED from the code: three lobes, born 3 px apart, 14 px apart at the end; the star 170 px on 1500, 210 on 1501, 105 on 1502; a spark lives 4 to 10 frames and is not drawn once it would lie. The sparks are thrown off the head as it leaves the muzzle, not from the muzzle itself.'],
         [(tag, n, f'draft {n}', 232, 815) for n in range(1500, 1522)], 240, 150, 8)
    grid('email-E4e-2-puff-right-enter', 'E4e 2 of 2  THE RIGHT TURRET fires on 1589, and THE ENTER KEY (ask d): every frame 1589 to 1612: real-size cuts x 1430 to 1700, y 835 to 965',
         [BASE() + '. Drawn in rising order of frames in the same run as sheet 1.',
          f'Asked: every frame 1596 to 1612 at real size; the word whole and the key as before the shot by 1608. MEASURED on the key\'s face (x 1462 to 1578, y 872 to 914), mean red, green, blue: {k0[0]:.0f}, {k0[1]:.0f}, {k0[2]:.0f} on 1588 and {k1[0]:.0f}, {k1[1]:.0f}, {k1[2]:.0f} on 1608.',
          'The head passes over the word on 1591 to 1598 (it flies from the muzzle beside the key, at the ruled speed); no burn and no mark is left on the key.'],
         [(tag, n, f'draft {n}', 1430, 835) for n in range(1589, 1613)], 270, 130, 6)

ARROW = (297, 455)

def three_s2(tag):
    # The critic's three drawn frames of 1:12 AM MST December 2, on the times as built: the red light, the hit's aftermath, the dash.
    B = BASE() + '. Grey labels: the draft before (run p-m, the fire not yet written out), which cannot be drawn again.'
    page('email-S2-1-light-1532', 'S2 1 of 3  THE GUNS LEAD HIM: 1532, two frames before the right gun fires at G (fires 1534, bursts on G 1565)', [B,
          'BELOW THE BAR by my own eye, worst first: the right light lies across the letters H, J, K, L and the word Enter (3 px wide, the words read through it);',
          'its end on G is a bare line end, hard to find; no lamp light on the deck yet; the burn on V still glows 20 frames after its burst. Left light on him: yes.'],
         (tag, 1532, 'draft 1532, whole frame at 960 wide'),
         [(tag, 1532, '1532: the left light on him, x 600 to 1080, y 790', 600, 790), (tag, 1532, '1532: the right light on G, x 960 to 1440, y 790', 960, 790)],
         [('p-m', 1530, 'BEFORE 1530 whole'), ('p-m', 1530, 'BEFORE 1530: x 600 to 1080, y 880', 600, 880, 480), (tag, 1532, '1532: the right muzzle, x 1240 to 1680, y 820', 1240, 820, 440)], low=150)
    page('email-S2-2-lying-1700', 'S2 2 of 3  AFTER THE HIT: 1700 (hit on T 1672 from the left gun; he was thrown right and lies on Y until 1723; the blast for H bursts 1706)', [B,
          'BELOW THE BAR by my own eye, worst first: he does not read as lying: he stands as on any key, only a curl of smoke on him; both lights run through his body;',
          'the 9 key is burned, its cap is NOT knocked off (not built); the left light lies across the words Caps Lock. T stays charred and is not pressed again (events check).'],
         (tag, 1700, 'draft 1700, whole frame at 960 wide'),
         [(tag, 1700, '1700: him, T, 8, 9 and the blast, x 880 to 1360, y 716', 880, 716), (tag, 1700, '1700: the field, x 120 to 600, y 250', 120, 250)],
         [('p-m', 1700, 'BEFORE 1700 whole'), ('p-m', 1700, 'BEFORE 1700: x 880 to 1360, y 790', 880, 790, 480), (tag, 1700, '1700: the left muzzle, x 240 to 700, y 820', 240, 820, 460)], low=150)
    page('email-S2-3-dash-1816', 'S2 3 of 3  THE DASH: 1816 (L pressed 1807, burst on R 1812, he crosses to E, pressed 1817; blasts in the air for D, bursts 1836, and for E, bursts 1851)', [B,
          'BELOW THE BAR by my own eye, worst first: he is a grey see-through smear, not the first thing found (he crosses 560 px in 10 frames); NEITHER light is on him',
          '(left still on J where he was, right on its way back from E): a breach of the light\'s terms; the right blast covers the word Enter (frame 5 of its flight).'],
         (tag, 1816, 'draft 1816, whole frame at 960 wide'),
         [(tag, 1816, '1816: him over R and T, x 860 to 1340, y 740', 860, 740), (tag, 1816, '1816: the left blast, x 240 to 720, y 800', 240, 800)],
         [('p-m', 1800, 'BEFORE 1800 whole'), (tag, 1816, '1816: the right blast on Enter, x 1380 to 1800, y 820', 1380, 820, 420), (tag, 1816, '1816: the bar, x 880 to 1180, y 930', 880, 930, 300), (tag, 1816, '1816: the field, x 120 to 560, y 330', 120, 330, 440)], low=150)

def hit_s3(tag):
    # The hit on T, every frame 1664 to 1700 and the frames after to his rising, as the critic asked 1:41 and 1:51 AM MST December 2.
    B = BASE() + ' and the acting helper\'s throw v4 as a scratch patch (src/cursor/body.ts, not mine, not committed).'
    CUTS = [(905, 722, 340, 180), (900, 720, 360, 160), (900, 720, 360, 160)]
    page('email-S3-1-hit-1672', 'S3 1 of 4  THE HIT ON T: frame 1672 whole, and the frames beside it at real size (left gun fired 1628; he is thrown right and comes to lie on Y)', [B] + HIT_LINES[0],
         (tag, 1672, 'draft 1672, the hit frame, whole at 960 wide'),
         [(tag, 1671, '1671, the frame before: x 820 to 1300, y 700', 820, 700), (tag, 1672, '1672, the hit: x 820 to 1300, y 700', 820, 700)],
         [(tag, 1673, '1673: x 820 to 1300, y 740', 820, 740, 480), (tag, 1675, '1675, in the air: x 820 to 1300, y 740', 820, 740, 480), (tag, 1700, '1700, lying on Y: x 880 to 1360, y 716', 880, 716, 480)], low=135)
    runs = [list(range(1664, 1679)), list(range(1679, 1694)), list(range(1694, 1701)) + [1706, 1712, 1718, 1723, 1727]]
    names = ['1664 to 1678: the flinch, the hit, the air', '1679 to 1693: the bounce, the slide, lying; the burst on 9 (1692)', '1694 to 1700, then 1706 to 1727: lying, the burst on H (1706), rising (from 1723)']
    for i, run in enumerate(runs):
        X, Y, W, H = CUTS[i]
        grid(f'email-S3-{i + 2}-hit-{run[0]}', f'S3 {i + 2} of 4  THE HIT, every frame at real size, x {X} to {X + W}, y {Y} to {Y + H}: {names[i]}', [B] + HIT_LINES[i + 1],
             [(tag, n, f'{n}', X, Y) for n in run], W, H, 5)

def hit_s4(tag):
    # The hit on T after the critic's ruling on S3 (2:24 AM MST December 2) and the Builder's of 2:47 AM: my own parts only (the dimming, the red T, the burst at the contact, the caps' jump, the dots). His body is still the acting helper's v4.
    B = BASE() + ' and the acting helper\'s throw v4 as a scratch patch (src/cursor/body.ts, not mine, not committed).'
    page('email-S4-1-hit-1672', 'S4 1 of 2  THE HIT ON T, my own parts mended: frame 1672 whole, S3 beside the draft on 1672, and the frames after at real size', [B] + S4_LINES[0],
         (tag, 1672, 'draft 1672, the hit frame, whole at 960 wide'),
         [('q-l', 1672, 'AS IT STOOD (S3): 1672, x 820 to 1300, y 700', 820, 700), (tag, 1672, 'DRAFT: 1672, x 820 to 1300, y 700', 820, 700)],
         [(tag, 1673, '1673: x 820 to 1300, y 740', 820, 740, 480), (tag, 1676, '1676: x 820 to 1300, y 740', 820, 740, 480), (tag, 1684, '1684, T dead: x 820 to 1300, y 740', 820, 740, 480)], low=135)
    grid('email-S4-2-hit-1670', 'S4 2 of 2  THE HIT, every frame 1670 to 1684 at real size, x 905 to 1245, y 722 to 902', [B] + S4_LINES[1],
         [(tag, n, f'{n}', 905, 722) for n in range(1670, 1685)], 340, 180, 5)

def hit_s5(tag):
    # The hit on T after the critic's ruling on S4 (3:14 AM MST December 2): the ball no longer over him, he found first on 1672, the splash as tongues, the veil halved, the ripple of the caps, the lights off the letters, T's cap down and tipped.
    import numpy as np
    B = BASE() + ' and the acting helper\'s throw v4 as a scratch patch (src/cursor/body.ts, not mine, not committed).'
    px = lambda t, n: np.asarray(frame(t, n).convert('RGB')).astype(float)
    cap = lambda t, n: tuple(int(round(v)) for v in px(t, n)[745:755, 955:965].reshape(-1, 3).mean(0))
    cut = lambda t, n: px(t, n)[700:970, 820:1300].mean()
    veil = ', '.join(f'{n}: {cut(tag, n):.0f} (S4: {cut("u-f", n):.0f})' for n in (1671, 1672, 1673, 1674))
    caps = ', '.join(f'{n} {cap(tag, n)}' for n in (1671, 1672, 1673, 1674, 1684))
    page('email-S5-1-hit-1672', 'S5 1 of 2  THE HIT ON T after the ruling on S4: frame 1672 whole, S4 beside the draft on 1672, and the frames after at real size', [B,
         'BELOW THE BAR by my own eye, worst first: on 1672 he stands upright as if nothing struck him (the body is v4; v5 is not with me. He is ONE whole figure there now: the arrow of 1672 is drawn from the frame\'s first sample, which is before the blow).',
         'Mine and open: few tongues show on 1672 and they are thin; T is white-hot as a whole square cap on 1672; the veil is 188, one over the 187 asked; the 7 cap is 17 lighter on 1672 (20 was asked): the two bounds pull apart;',
         'the ball by Caps Lock on the whole frame is the left gun\'s next shot (fired 1665, for Y, bursts 1712), as bright as the contact; no light is on him from the hit until he lies (the red dot on the 9 is the right gun\'s aim for 1703).',
         f'MEASURED, mean of the cut x 820 to 1300, y 700 to 970: {veil}.',
         f'MEASURED, the 7 cap (px 955 to 965, 745 to 755): {caps}.'],
         (tag, 1672, 'draft 1672, the hit frame, whole at 960 wide'),
         [('u-f', 1672, 'AS IT STOOD (S4): 1672, x 820 to 1300, y 700', 820, 700), (tag, 1672, 'DRAFT: 1672, x 820 to 1300, y 700', 820, 700)],
         [(tag, 1673, '1673: x 820 to 1300, y 740', 820, 740, 480), (tag, 1676, '1676: x 820 to 1300, y 740', 820, 740, 480), (tag, 1684, '1684, T dead and down: x 820 to 1300, y 740', 820, 740, 480)], low=110)
    grid('email-S5-2-hit-1670', 'S5 2 of 2  THE HIT, every frame 1670 to 1684 at real size, x 905 to 1245, y 722 to 902', [B,
         'Worst first: the body (v4) as on sheet 1. Mine: on 1672 the splash is mostly the white-hot key under him, the tongues are thin; the sparks of 1674 to 1680 are the same as on S4.',
         'MENDED since S4: 1670, 1671 the ball ends at his struck side, he is whole; 1672 one figure with his dark rim, the splash under him; the caps answer as a ripple from T (9 px on 1672, the next ring 5.5 px on 1673, at rest by 1678; each letter drawn once);',
         'two drops land as small burns that stay, on Y (1673) and on U (1674); T is down in its bed and tipped from 1673; the red mark on the 9 lies beside the figure, not on it; no light lies on Y (no light is on him from the hit until he lies).'],
         [(tag, n, f'{n}', 905, 722) for n in range(1670, 1685)], 340, 180, 5)

def hit_s7(tag):
    # The hit on T after the critic's ruling on S5 (3:44 AM MST December 2): the contact as a body of fire thrown past him with a dark rim, sparks born at T and out by 1679, T's heat in the cap's shape. No shot moved.
    import numpy as np
    B = BASE() + '; scratch, not mine and in no commit: the throw v4 (src/cursor/body.ts) and the wiring helper\'s one-sample patch.'
    def strong(t, n, box):
        a = np.asarray(frame(t, n).convert('RGB').resize((960, 540), Image.LANCZOS)).astype(float)[box[1]:box[3], box[0]:box[2]]
        mx = a.max(2)
        return int((((mx - a.min(2)) / np.maximum(mx, 1) > 0.6) & (mx > 150)).sum())
    C, BALL = (440, 360, 640, 480), (150, 400, 290, 465)
    count = lambda n: f'{n}: contact {strong(tag, n, C)} px (S5: {strong("u-n", n, C)}), the ball by Caps Lock {strong(tag, n, BALL)} px'
    W = 'BELOW THE BAR by my own eye, worst first: on 1672 he still stands upright beside the fire (body v4, drawn from the frame\'s first sample, before the blow; the last-sample choice and v5 are not with me yet).'
    M = 'MEASURED on the whole frame at 960, strong colour = saturation over 0.6 and brightest channel over 150 (my reading of the critic\'s count; it gives 44 and 613 on S5 against his 46 and 660):'
    for k, n in enumerate((1672, 1673)):
        page(f'email-S7-{k + 1}-hit-{n}', f'S7 {k + 1} of 3  THE HIT ON T after the ruling on S5: frame {n} whole at 960, and S5 over the draft at real size. No shot moved.', [B, W,
             'Mine and open: the fire is a flat painted shape (three coats: dark rim, orange, pale middle) and may read as drawn, not burning; the char on T\'s bed is mostly under the fire on 1672; the tongues are 60 to 190 px at 1920.',
             M, '   ' + count(n) + ' (asked: at least 1,500 at the contact on 1672). Strong colour on his body: none seen at real size (by eye, not counted). A thin wisp of smoke from T crosses him from 1673 on.'],
             (tag, n, f'draft {n}, whole at 960 wide'),
             [('u-n', n, f'AS IT STOOD (S5): {n}, x 820 to 1300, y 720', 820, 720), (tag, n, f'DRAFT: {n}, x 820 to 1300, y 720', 820, 720)], [], low=0)
    grid('email-S7-3-hit-1670', 'S7 3 of 3  THE HIT, every frame 1670 to 1680 at real size, x 905 to 1245, y 722 to 902; the last two cells are S5 as it stood', [B, W,
         'ASKED (a): a body of orange and yellow thrown past him, right and up, with a dark rim, under him; (b) sparks born at T on 1672 and 1673, 4 to 30 px, most thrown away from the gun, each out inside 6 frames, none after 1679;',
         '(c) T\'s heat in the cap\'s shape, no round disc; (d) he is drawn from one sample on 1672 to 1677 (first sample). Straight above, a spark cannot be seen to fall: they slow and go out.'],
         [(tag, n, f'{n}', 905, 722) for n in range(1670, 1681)] + [('u-n', 1672, 'AS IT STOOD (S5): 1672', 905, 722), ('u-n', 1673, 'AS IT STOOD (S5): 1673', 905, 722)], 340, 180, 5)

def hit_s8(tag):
    # The hit on T after the critic's ruling on S7 (4:11 AM MST December 2): the fire soft and of one stuff with the ball, living six frames; sparks drawn once; T unevenly hot; his first struck pose on 1672 (the shutter's last sample). No shot moved.
    import numpy as np
    B = BASE()
    S = 'Scratch, not mine and in no commit: the throw v4 (src/cursor/body.ts) and the wiring helper\'s one-sample patch 2 with my hook. T\'s letter is not seen through its glow on 1677 to 1680: open, mine.'
    def strong(t, n, box):
        a = np.asarray(frame(t, n).convert('RGB').resize((960, 540), Image.LANCZOS)).astype(float)[box[1]:box[3], box[0]:box[2]]
        mx = a.max(2)
        m = ((mx - a.min(2)) / np.maximum(mx, 1) > 0.6) & (mx > 150)
        ys, xs = np.nonzero(m)
        # (the box of the fire: the columns and rows that hold at least 3 such px, so that a lone spark does not stretch it)
        cols = np.nonzero(m.sum(0) >= 3)[0]
        rows = np.nonzero(m.sum(1) >= 3)[0]
        return int(m.sum()), (int(cols.max() - cols.min() + 1) if len(cols) else 0), (int(rows.max() - rows.min() + 1) if len(rows) else 0)
    C, BALL = (440, 320, 760, 480), (150, 400, 290, 465)
    def count(n):
        k, w, h = strong(tag, n, C)
        return f'{n}: {k} px, {w} by {h} (S7 {strong("u-u", n, C)[0]})'
    W = 'BELOW THE BAR by my own eye, worst first: the fire still runs from him away to the right, so it can read as him throwing it; tongues lie over the letters of Y, 8 and 9 on 1673 to 1675; the tongues still have a painted edge.'
    M = 'MEASURED at 960, strong colour (saturation over 0.6) round the contact, px and box: ' + '; '.join(count(n) for n in (1672, 1673, 1674, 1675)) + f'; the ball on 1672: {strong(tag, 1672, BALL)[0]}.'
    page('email-S8-1-hit-1672', 'S8 1 of 3  THE HIT ON T after the ruling on S7: frame 1672 whole at 960, and S7 over the draft at real size. No shot moved.', [B, W, M, S,
         'On 1672 he is drawn from the shutter\'s LAST sample (the wiring helper\'s trial): his first struck pose. The burst is on both samples of 1672 (it was on one of two until now).'],
         (tag, 1672, 'draft 1672, whole at 960 wide'),
         [('u-u', 1672, 'AS IT STOOD (S7): 1672, x 820 to 1300, y 720', 820, 720), (tag, 1672, 'DRAFT: 1672, x 820 to 1300, y 720', 820, 720)], [], low=0)
    grid('email-S8-2-hit-three', 'S8 2 of 3  THE HIT: 1672, 1673 and 1674 whole, side by side at 640 wide (three at 960 are 1.56 megapixels, over the sheet\'s bound of 1.15; 1672 is whole at 960 on sheet 1)', [B, W, M],
         [(tag, n, f'draft {n}, whole at 640 wide') for n in (1672, 1673, 1674)], 640, 360, 3)
    grid('email-S8-3-hit-1670', 'S8 3 of 3  THE HIT, every frame 1670 to 1680 at real size, x 905 to 1245, y 722 to 902; the last two cells are S7 as it stood', [B + ' ' + S[:S.index(' T\'s letter')], W + ' T\'s letter is not seen on 1677 to 1680.',
         'ASKED: (i) fire of one stuff with the ball, no drawn line; (ii) 1672 a short hard burst, 1673 the longest, torn, then it dies over four frames (the Builder, 4:23: four or more; the critic asked gone on 1675); (iii) each spark drawn once (counted in whole frames);',
         '(iv) T unevenly hot, its letter dark from 1677; (v) T\'s own strand of smoke waits until he lies (27 frames). The curl that rides on him is the arrow\'s own burn wisp (src/cursor, not mine): put to the Builder.'],
         [(tag, n, f'{n}', 905, 722) for n in range(1670, 1681)] + [('u-u', 1672, 'AS IT STOOD (S7): 1672', 905, 722), ('u-u', 1673, 'AS IT STOOD (S7): 1673', 905, 722)], 340, 180, 5)

def hit_s9(tag):
    # The hit on T after the critic's ruling on S8 (4:35 AM MST December 2): a splash AGAINST him (wings above and below, a little thrown back, nothing rooted on his far side); from 1673 the fire stays on T, where he was, and shrinks back to it; flames soft, of the blast's own glow.
    import numpy as np
    B = BASE().replace('(2 samples a frame)', '(his body from ONE sample a frame, 1670 to 1874)')
    S = 'Scratch, not mine and in no commit: the throw v5 (src/cursor) and the wiring helper\'s one-sample patch 2 with my hook (the shutter\'s last sample 1672 to 1697). The shots are the moved list of 5:15 AM (fire tool EXIT 0): the hitting blast leaves the left gun on 1630.'
    def strong(t, n, box):
        a = np.asarray(frame(t, n).convert('RGB').resize((960, 540), Image.LANCZOS)).astype(float)[box[1]:box[3], box[0]:box[2]]
        mx = a.max(2)
        m = ((mx - a.min(2)) / np.maximum(mx, 1) > 0.6) & (mx > 150)
        cols = np.nonzero(m.sum(0) >= 3)[0]
        rows = np.nonzero(m.sum(1) >= 3)[0]
        return int(m.sum()), (int(cols.max() - cols.min() + 1) if len(cols) else 0), (int(rows.max() - rows.min() + 1) if len(rows) else 0)
    C = (440, 320, 760, 480)
    def count(n):
        k, w, h = strong(tag, n, C)
        return f'{n}: {k} px, {w} by {h} (S8 {strong("u-y", n, C)[0]})'
    W = 'BELOW THE BAR by my own eye, worst first: on 1673 the fire is still a few pointed tongues about one place and can read as a star; on 1674 and 1675 it is a small cluster of leaves on T. He hardly leaves T between 1672 and 1673 (the body, not mine).'
    W2 = 'Next: sparks lie over the letters of Y and U on 1673 to 1676; T\'s letter is faint from 1678. MENDED since S8: no jet past him; no tongue over the 8 and 9; the flames have no rim; T\'s cap is sharp edged on 1676, 1677 (its char lay over the driven cap).'
    M = 'MEASURED at 960, strong colour (saturation over 0.6) round the contact, px and box: ' + '; '.join(count(n) for n in (1672, 1673, 1674, 1675)) + '.'
    page('email-S9-1-hit-1672', 'S9 1 of 3  THE HIT ON T after the ruling on S8: frame 1672 whole at 960, and S8 over the draft at real size', [B, W, W2, M, S[:S.index(' The shots are')], S[S.index('The shots are'):] + ' A second blast (left gun, fired 1657, for U on 1715) is over the A key.'],
         (tag, 1672, 'draft 1672, whole at 960 wide'),
         [('u-y', 1672, 'AS IT STOOD (S8): 1672, x 820 to 1300, y 720', 820, 720), (tag, 1672, 'DRAFT: 1672, x 820 to 1300, y 720', 820, 720)], [], low=0)
    grid('email-S9-2-hit-three', 'S9 2 of 3  THE HIT: 1672, 1673 and 1674 whole, side by side at 640 wide (three at 960 are over the sheet\'s bound of 1.15 megapixels; 1672 is whole at 960 on sheet 1)', [B, W, W2, M],
         [(tag, n, f'draft {n}, whole at 640 wide') for n in (1672, 1673, 1674)], 640, 360, 3)
    grid('email-S9-3-hit-1670', 'S9 3 of 3  THE HIT, every frame 1670 to 1680 at real size, x 905 to 1245, y 727 to 897; the last four cells are S8 as it stood', [B, S, W, W2,
         'ASKED on S8: (1) 1672 a splash against him, two wings of 30 to 50 px at 960, a little thrown back, nothing rooted on his far side; (2) 1673 the fire on T, where he was; (3) tongues as flame, none over 90 px at 960;',
         '(4) it shrinks back to T: half, a third, licks, embers; (5) T\'s cap sharp edged on 1676 and 1677, its letter dark from 1677.'],
         [(tag, n, f'{n}', 905, 727) for n in range(1670, 1681)] + [('u-y', n, f'AS IT STOOD (S8): {n}', 905, 727) for n in (1672, 1673, 1674, 1676)], 340, 170, 5)

def dodge_s10(tag):
    # The drawn dodge before the hit (Builder, December 2, 4:23 and 4:58 AM MST): over C, not pressed; he steps off it, the left gun's blast passes where he stood and bursts on V; he steps back and presses C.
    B = BASE()
    frames = [1492, 1496, 1498, 1500, 1502, 1504, 1508, 1512, 1518, 1523]
    grid('email-S10-dodge-1492', 'S10  THE DRAWN DODGE ON C, ten frames of 1492 to 1523 at real size, x 640 to 1000, y 760 to 990 (every frame 1488 to 1526 is drawn and can be sent)', [B,
         'BELOW THE BAR by my own eye, worst first: the step off the key is a slide of the standing arrow, with no acting in the body yet (asked of the acting helper); both red lights ride beside him through it.',
         'Next: the burst on V (1512) is one white patch for a frame. MEASURED by the fire tool (EXIT 0, 12:14:30Z): he leaves C on 1496, is 44 px off after three frames and 160 px at most; the blast\'s head passes 2 px from',
         'where he stood; no part of it nearer than 48 px to him; it bursts on V on 1512, 105 px from his edge. STATED from the script: over C from 1492, C pressed 1523 (was 1505). No other press moves; 1672 and 1872 stand.'],
         [(tag, n, f'{n}', 640, 760) for n in frames], 360, 230, 5)

def swerve_s11(tag):
    # The drawn dodge in the dash (Builder, December 2, 4:23 and 4:58 AM MST): in the long crossing from the dot to C the left gun's blast comes at him along his line; he swerves up the page, it passes where he was and bursts on the space bar behind him.
    B = BASE().replace('(2 samples a frame)', '(his body from ONE sample a frame, 1670 to 1874)')
    grid('email-S11-swerve-1834', 'S11  THE DRAWN DODGE IN THE DASH, the dot to C: 1834 to 1840 and 1842 at real size, x 810 to 1450, y 872 to 1054 (every frame 1826 to 1844 is drawn and can be sent)', [B,
         'BELOW THE BAR by my own eye, worst first: the body does not act the swerve (one pose, turned along his way; the acting helper\'s, asked); the burst on the space bar (1840) is one white patch for a frame.',
         'MEASURED by the fire tool (EXIT 0, 12:31:16Z): he leaves his line on 1834, is 67 px off it on 1836 and 92 px on 1837 to 1838; the blast\'s head passes 17 px from the line he was on; no part of it nearer than 39 px to him;',
         'it bursts on the space bar on 1840, 261 px from his edge. STATED from the script: C pressed 1842, three still frames on it; the longest step in the swerve 86 px (bound 90).',
         'Next: a red light rides close against him on every frame (1836: two beside his rim). Body v5 and the one-sample hook are scratch, in no commit.'],
         [(tag, n, f'{n}', 810, 872) for n in (1834, 1835, 1836, 1837, 1838, 1839, 1840, 1842)], 640, 182, 2)

def dash_s6(tag):
    # The dash, every frame of one short and one long crossing at film size (Builder, December 2, 1:55 and 2:12 AM MST): x to a, and the dot to c.
    B = BASE() + '; each frame of 1728 to 1874 drawn from ONE sample (the wiring helper\'s switch, a scratch in my tree, in no commit).'
    grid('email-S6-1-dash-short', 'S6 1 of 3  THE DASH, a short crossing, every frame 1762 to 1771 at real size, x 500 to 800, y 850 to 1050: X pressed 1763, A pressed 1769', [B,
         'BELOW THE BAR by my own eye, worst first: on 1769 to 1771 a blast in flight (left gun, fired 1759) passes over the A key and lies against him as he presses it, and does not strike him: he would be hit. Mine: the fire plan lets a flight cross him.',
         'Next: two red dots ride on his body (both lights on him); a wisp of smoke trails him. SEEN: one sharp whole body on every frame, rim and white at full strength; the key down under him on 1763 to 1765 and 1769 to 1771.',
         'STATED from the script: still on X 1763 to 1765 (0 px between them), then steps of 25, 57, 57 and 27 px to A; still on A 1769 to 1771. His pose is the acting helper\'s v4 (scratch); the lean of v5 is not in.'],
         [(tag, n, f'{n}', 500, 850) for n in range(1762, 1772)], 300, 200, 5)
    for i, run in enumerate([range(1827, 1835), range(1835, 1843)]):
        grid(f'email-S6-{i + 2}-dash-long-{run[0]}', f'S6 {i + 2} of 3  THE DASH, long crossing, every frame {run[0]} to {run[-1]}, real size, x 780 to 1580, y 925 to 1075', [f'join {JOIN}; head {head()}; draft tier; the dot pressed 1825, C pressed 1840;',
             'film only (email=one); frames 1728 to 1874 from ONE sample (wiring\'s switch, scratch, in no commit); body v4 (scratch).',
             'BELOW THE BAR, worst first: 1835 to 1838 a blast in flight (right gun) passes him at touching distance and does not',
             'strike him; on 1836 it lies against his back (mine: the fire plan). Next: two red dots on him. SEEN: one sharp whole body',
             'on every frame. STATED: still on the dot 1825 to 1828, steps 10, 31, 52, 70, 73 (six times), 52, 12 px, still on C 1840 to 1842.'],
             [(tag, n, f'{n}', 780, 925) for n in run], 800, 150, 1)

S4_LINES = [
    ['BELOW THE BAR by my own eye, worst first: on 1672 he stands upright as if nothing struck him and from 1678 he reads as an arrow turned over (the body is v4; v5 is not with me). Mine and open: at 960 wide the hit is',
     'still small on the page (a splash of about 170 px at 960, two pale frames); the 9 is burned, its cap not knocked off; T is charred, its cap neither dipped nor cracked; the dots lie where the logic has him, not where he is drawn.',
     'MENDED: no key is darker on the hit (the card that warmed by taking blue and green away is now one card that only adds light, gone in 6 frames); T is no flat red; the burst is at the contact, under him, thrown on past him.'],
    ['Worst first: the body (v4) as above. Mine: on 1672 and 1673 the legends and the old burns go pale under the flash (two frames); the splash is one white shape on 1672 and 1673; no smoke shows yet on T at this size.',
     'MEASURED on the cap of the 7 key (px 955 to 965, 745 to 755), 1671 to 1676, in the mail. The caps jump on their bed 6 px on 1672 and settle over 8 frames; the deck plate stays (moved, it bares a black line along its top).']]

HIT_LINES = [
    ['BELOW THE BAR by my own eye, worst first: the throw shown is the smaller v4 (150 px, at rest 1690 on Y); the Builder ruled v5 at 2:12 AM (315 px, at rest by 1698), not yet with me.',
     'Mine and open: on 1672 the keys round the hit go DARKER, not lighter (MEASURED, R near side 184 to 170, Y 213 to 180; asked: 20 lighter); T shows as a flat red block on 1672, 1673 (cause not found yet);',
     'the cap of the 9 is burned, not knocked off (not built); T is charred, its cap neither dipped nor cracked. Mended since S2: the star hid him on 1672; it now stands 66 px to the side the blast came from.'],
    ['Worst first: on 1672 he stands upright as before the blow, no bend (v5 brings it); 1670, 1671 the flinch is a small lean only. The red dots are the guns\' lights (12 px, no ring), new; no line through him.',
     'MEASURED by logic trace: steps 24, 25, 24, 24 px on 1673 to 1676, top 25 px over the cap; the star 116 px across; 14 sparks from 1672 at 15 to 25 px a frame (STATED from the numbers, 900 to 1500 px a second).'],
    ['Worst first: from 1678 he stands on his point with his tail up and reads as an arrow turned over, not as lying; T glows orange to past 1693 (asked: dead within 12 frames).',
     'MEASURED by logic trace: bounce 1677 to 1681, 11 px high; slide 26 px, 1681 to 1689; at rest 1690. The burst on 9 (1692) is 48 px from his middle at its edge; its star lies beside him, not on him.'],
    ['Worst first: nothing is alive on him while he lies but his thin smoke; the two flinches (1692, 1706) do not show as hops; 1727 he is a see-through smear (my old dash sets off 1723 while he is righted: to be rebuilt,',
     'set off 1728 as ruled). One light stays on him while the other goes to its key (left to H for 1706). The 9: burned and still glowing on 1712, its cap in place (asked: knocked off).']]

if __name__ == '__main__':
    which = sys.argv[1]
    tag = sys.argv[2] if len(sys.argv) > 2 else 'one-f1'
    {'three-s2': three_s2, 'hit-s3': hit_s3, 'hit-s4': hit_s4, 'hit-s5': hit_s5, 'hit-s7': hit_s7, 'hit-s8': hit_s8, 'hit-s9': hit_s9, 'dodge-s10': dodge_s10, 'swerve-s11': swerve_s11, 'dash-s6': dash_s6, 'rise-strip': rise_strip, 'rise-beside': rise_beside, 'rise-c': rise_c, 'rise-d': rise_d, 'turret-e': turret_e, 'seat-8': seat_8, 'slab': slab, 'grit': grit, 'arrow': arrow, 'slab-b': slab_b, 'slab-d': slab_d, 'muzzle-c': muzzle_c, 'hit-d': hit_d, 'plates-b': plates_b, 'seat-k': seat_k, 'puff-d': puff_d, 'burst-c': burst_c, 'plates-a': plates_a, 'slab-c': slab_c, 'shot-b': shot_b, 'fix-b': fix_b, 'line-b': line_b, 'grit-b': grit_b, 'arrow-b': arrow_b, 'entrance': entrance, 'shot': shot, 'typing': typing, 'fix': fix}[which](tag)
