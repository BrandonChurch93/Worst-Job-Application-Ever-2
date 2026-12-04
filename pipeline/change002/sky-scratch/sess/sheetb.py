from PIL import Image, ImageDraw, ImageFont
import sys
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
bolts = [
  (8088, 'r1', 'sweep', (346, 440), 'SWEEP'), (8178, 'r1', 'hit1', (1572, 492), 'HIT1'), (8250, 'p3', 'slam-ring', (431, 575), 'HIT2'),
  (8747, 'r1', 'power', (1525, 634), 'POWERUP'), (8868, 'r1', 'split', (1511, 622), 'ROUND2'), (9150, 'r1', 'change', (1499, 430), 'STAGE2 + 40, third full frame'), (9558, 'r1', 'fall', (1616, 585), 'FALL'),
]
for f, tag, row, foot, cue in bolts:
    im = Image.open(f'/tmp/sess/K/{tag}-f{f}.png').convert('RGB')
    assert im.size == (1920, 1080), im.size
    x0 = min(max(foot[0] - 200, 0), 1520); y0 = min(max(foot[1] - 480, 0), 540)
    sh = Image.new('RGB', (960 + 8 + 400, 540 + 56), (16, 16, 18))
    sh.paste(im.resize((960, 540), Image.LANCZOS), (0, 56))
    sh.paste(im.crop((x0, y0, x0 + 400, y0 + 540)), (968, 56))
    d = ImageDraw.Draw(sh)
    d.rectangle((x0 // 2, 56 + y0 // 2, (x0 + 400) // 2, 56 + (y0 + 540) // 2), outline=(255, 230, 0))
    head = '44fa6737' if tag == 'r1' else 'e09b920b'
    d.text((8, 6), f'film frame {f}  ({cue}), row "{row}", whole picture at 960 wide', fill=(235, 235, 235), font=font)
    d.text((8, 30), f'sky file of {head} on local join 8c7fcf48 (camera 5b464c57, arena dd55244b, boss 42777e08)', fill=(170, 170, 170), font=small)
    d.text((976, 6), 'yellow box at real size (1920)', fill=(255, 230, 0), font=font)
    d.text((976, 30), f'x {x0} to {x0 + 400}, y {y0} to {y0 + 540}', fill=(170, 170, 170), font=small)
    sh.save(f'/tmp/sess/send/r2-far-bolt-{f}.png')
    print(f, sh.size, sh.size[0] * sh.size[1] / 1e6)
