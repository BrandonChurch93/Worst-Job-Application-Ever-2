from PIL import Image, ImageDraw, ImageFont
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
W, H = 680, 383
sh = Image.new('RGB', (W * 2, (H + 30) * 2), (16, 16, 18)); d = ImageDraw.Draw(sh)
for j, f in enumerate((9150, 9195)):
    for i, (tag, k) in enumerate((('q1', '1.6 (in the head)'), ('q2', '2.4 (trial, not committed)'))):
        im = Image.open(f'/tmp/sess/K/{tag}-f{f}.png').convert('RGB').resize((W, H), Image.LANCZOS)
        sh.paste(im, (i * W, j * (H + 30) + 30))
        d.text((i * W + 6, j * (H + 30) + 6), f'film frame {f}, rim strength {k}, f1f3f5ac + join 8c7fcf48', fill=(235, 235, 235), font=font)
sh.save('/tmp/sess/send/r2-rim-pair.png'); print(sh.size, sh.size[0] * sh.size[1] / 1e6)
