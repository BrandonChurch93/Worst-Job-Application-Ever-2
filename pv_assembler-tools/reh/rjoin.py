# rjoin.py NAME [--pinball own|p46]  : the rehearsal's join (ASM's own, scratch). Pieces in /tmp/reh/pieces/<FIRST>/ (the files each machine mailed).
# Boss ranges that are not in get a card of their length naming them. Opening, Step 1, Decision: cards (not drawn in this rehearsal).
# Pinball: Preview 46's picture from played 3180 and a card over what it is short (or my own run's clips if --pinball own).
# Writes /tmp/reh/join/NAME-silent.mp4 (30 pictures a second, every second played frame, 6,962 pictures) and prints what it laid.
import sys, os, glob, subprocess, json
from PIL import Image, ImageDraw, ImageFont
name = sys.argv[1]; pin = sys.argv[sys.argv.index('--pinball') + 1] if '--pinball' in sys.argv else 'own'
J = '/tmp/reh/join'; os.makedirs(J, exist_ok=True)
RANGES = [(6322, 7718), (7720, 8318), (8320, 8728), (8730, 9794), (9796, 10054), (10056, 10852), (10854, 11222), (11224, 12194), (12196, 12710), (12712, 12960)]
ENC = ['-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-g', '30']
def count(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    return int(r) if r.isdigit() else -1
def card(tag, lines, n):
    png = f'{J}/card-{tag}.png'; out = f'{J}/card-{tag}.mp4'
    im = Image.new('RGB', (960, 540), (0, 0, 0)); d = ImageDraw.Draw(im)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
    y = 180
    for i, l in enumerate(lines):
        f = big if i == 0 else small; w = d.textlength(l, font=f); d.text(((960 - w) / 2, y), l, font=f, fill=(255, 255, 255)); y += 50 if i == 0 else 34
    im.save(png)
    x = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', png, '-frames:v', str(n)] + ENC + [out]).returncode
    assert x == 0 and count(out) == n, (tag, x, count(out), n)
    return out
parts = []; said = []; total = 0
def put(f, n, what):
    global total
    parts.append(f); total += n; said.append(f'{what}: {n} pictures')
put(card('opening', ['THE OPENING', 'played frames 0 to 1055', 'not drawn in this rehearsal'], 528), 528, 'opening 0-1054 CARD')
put(card('step1', ['STEP 1', 'played frames 1056 to 3179', 'not drawn in this rehearsal'], 1062), 1062, 'step 1 1056-3178 CARD')
MINE = int(os.environ.get('MINE_LAST', '3958'))   # v4: the split of 05:30Z: mine (from my session's frames) to MINE_LAST, arena 4060 (only if MINE_LAST is 4058), effects 4284, sound 4620, email 4760 (slow run OFF tonight), sound 5022, arena 5662
PIN = [(3180, MINE)] + ([(3960, 4058)] if MINE == 3958 else []) + [(4060, 4178), (4180, 4282), (4284, 4618), (4620, 4758), (4760, 5020), (5022, 5660), (5662, 6320)]
EXTRA = {4760: ['On Thursday the slow run down the spiral stands here', '(tonight this stretch is drawn with the slow run off)']}
def seqclip(first, last, tag):
    # my own run's pictures first..last as far as they are drawn in a row; returns (file, pictures)
    seq = f'{J}/pinseq-{tag}'; subprocess.run(['rm', '-rf', seq]); os.makedirs(seq); k = 0
    for fr in range(first, last + 1, 2):
        p = f'/tmp/slice-3180/frames/f-{fr:05d}.png'
        if not (os.path.exists(p) and os.path.getsize(p) > 0): break
        os.symlink(p, f'{seq}/{k:05d}.png'); k += 1
    if not k: return None, 0
    o = f'{J}/pin-own-{first}-{first + 2 * (k - 1)}.mp4'
    x = subprocess.run(['nice', '-n', '19', 'ffmpeg', '-nostdin', '-v', 'error', '-y', '-framerate', '30', '-i', f'{seq}/%05d.png', '-frames:v', str(k)] + ENC + [o]).returncode
    assert x == 0 and count(o) == k, (x, count(o), k)
    return o, k
pinmissing = []
if pin == 'own':
    for a, b in PIN:
        want = (b - a) // 2 + 1
        if a == 3180:
            o, k = seqclip(a, b, 'mine')
            if k: put(o, k, f'pinball {a}-{a + 2 * (k - 1)} my own session on the rehearsal join')
            if k < want:
                a0 = a + 2 * k; pinmissing.append((a0, b))
                put(card(f'pinball-{a0}', ['THE PINBALL SCENE', f'played frames {a0} to {b}', 'not drawn by the time of this join'], want - k), want - k, f'pinball {a0}-{b} CARD (not drawn by the time of this join)')
            continue
        cl = sorted(glob.glob(f'/tmp/reh/pieces/{a}/own-{a}-{b}-p*.mp4'), key=lambda p: int(p.split('-p')[-1].split('.')[0]))
        n = sum(count(f) for f in cl) if cl else 0
        if cl and n == want:
            for f in cl: parts.append(f)
            total += n; said.append(f'pinball {a}-{b}: {n} pictures in {len(cl)} clips')
        else:
            pinmissing.append((a, b)); why = 'not in by the time of this join' if not cl else f'NOT AS ORDERED: {n} pictures of {want}'
            put(card(f'pinball-{a}', ['THE PINBALL SCENE', f'played frames {a} to {b}', why] + EXTRA.get(a, []), want), want, f'pinball {a}-{b} CARD ({why})')
else:
    put(card('pinball', ['THE PINBALL SCENE', 'played frames 3180 to 6320', 'not drawn by the time of this join'], 1571), 1571, 'pinball 3180-6320 CARD'); pinmissing.append((3180, 6320))
missing = []
for a, b in RANGES:
    want = (b - a) // 2 + 1
    cl = sorted(glob.glob(f'/tmp/reh/pieces/{a}/own-{a}-{b}-p*.mp4'), key=lambda p: int(p.split('-p')[-1].split('.')[0]))
    n = sum(count(f) for f in cl) if cl else 0
    if cl and n == want:
        for f in cl: parts.append(f)
        total += n; said.append(f'boss {a}-{b}: {n} pictures in {len(cl)} clips')
    else:
        missing.append((a, b)); why = 'not in by the time of this join' if not cl else f'NOT AS ORDERED: {n} pictures of {want}'
        put(card(f'boss-{a}', ['THE BOSS SCENE', f'played frames {a} to {b}', why], want), want, f'boss {a}-{b} CARD ({why})')
put(card('decision', ['THE DECISION PAGE', 'played frames 12962 to 13923', 'not drawn in this rehearsal'], 481), 481, 'decision 12962-13922 CARD')
lst = f'{J}/{name}.txt'; open(lst, 'w').write(''.join(f"file '{f}'\n" for f in parts))
out = f'{J}/{name}-silent.mp4'
x = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', out]).returncode
got = count(out)
print('\n'.join(said)); print('MISSING pinball ranges:', pinmissing); print('MISSING boss ranges:', missing)
print(f'JOIN EXIT {x} | pictures {got} of 6962 (sum of parts {total}) | {os.path.getsize(out)} bytes | {out}')
json.dump({'said': said, 'missing': missing, 'pinmissing': pinmissing, 'pictures': got}, open(f'{J}/{name}.json', 'w'), indent=1)
sys.exit(0 if x == 0 and got == 6962 == total else 1)
