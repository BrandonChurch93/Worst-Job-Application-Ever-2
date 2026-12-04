# tjoin.py NAME : Thursday's join (ASM's own, scratch). Pieces in /tmp/thu/pieces/<FIRST>/ (the files each machine mailed; my own from /tmp/slice-<FIRST>/).
# Every range that is not in gets a card of its length naming it. Writes /tmp/thu/join/NAME-silent.mp4 (30 pictures a second, every second played frame, 6,962 pictures).
import sys, os, glob, subprocess, json
from PIL import Image, ImageDraw, ImageFont
name = sys.argv[1]; J = '/tmp/thu/join'; os.makedirs(J, exist_ok=True); D = '/tmp/thu/pieces'
RANGES = ([(0, 3178, 'opening and step 1')] if not os.path.exists('/tmp/thu/SPLIT-1056') else [(0, 1054, 'opening'), (1056, 3178, 'step 1')]) + [ (3180, 3958, 'pinball'), (3960, 4282, 'pinball'), (4284, 4758, 'pinball'), (4760, 4928, 'pinball, the slow run inside'), (4930, 5398, 'pinball, the slow run inside'), (5400, 6320, 'pinball'),
          (6322, 7718, 'boss'), (7720, 8728, 'boss'), (8730, 9794, 'boss'), (9796, 11222, 'boss'), (11224, 12224, 'boss'), (12226, 12960, 'boss, the walk and the press'), (12962, 13922, 'decision')]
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
parts = []; said = []; total = 0; missing = []
for a, b, what in RANGES:
    want = (b - a) // 2 + 1
    cl = sorted(glob.glob(f'{D}/{a}/own-{a}-{b}-p*.mp4'), key=lambda p: int(p.split('-p')[-1].split('.')[0]))
    n = sum(count(f) for f in cl) if cl else 0
    if cl and n == want:
        parts += cl; total += n; said.append(f'{what} {a}-{b}: {n} pictures in {len(cl)} clips')
    else:
        missing.append((a, b)); why = 'not in by the time of this join' if not cl else f'NOT AS ORDERED: {n} pictures of {want}'
        parts.append(card(f'{a}', [what.upper(), f'played frames {a} to {b}', why], want)); total += want; said.append(f'{what} {a}-{b} CARD ({why}): {want} pictures')
lst = f'{J}/{name}.txt'; open(lst, 'w').write(''.join(f"file '{f}'\n" for f in parts))
out = f'{J}/{name}-silent.mp4'
x = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', out]).returncode
got = count(out)
print('\n'.join(said)); print('MISSING ranges:', missing)
print(f'JOIN EXIT {x} | pictures {got} of 6962 (sum of parts {total}) | {os.path.getsize(out)} bytes | {out}')
json.dump({'said': said, 'missing': missing, 'pictures': got}, open(f'{J}/{name}.json', 'w'), indent=1)
sys.exit(0 if x == 0 and got == 6962 == total else 1)
