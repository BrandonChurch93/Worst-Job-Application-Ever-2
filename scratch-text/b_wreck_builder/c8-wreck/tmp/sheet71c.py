from PIL import Image, ImageDraw, ImageFont
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
heads = ['SHEET 71c, wreck: the smoke at the cap through the walk and the press. Draft setting 960 by 540, all tiles at real size (1 film px = 1 px). LOCAL TRIAL, uncommitted.',
 'MEASURED against join cb4be3a6 on 10238, 10250, 10310, 10370, 10400: differing film px on the face 0, the word 0, the rim and housing 0, the letters 0, his figure 0;',
 'in the 10 px rings round the button, the letters and the figure 0 px differ, none brighter; within 10 film px (20 at 1920) of the words box 0 px differ.',
 'Red share outside the face, in 100, join / mine: 10250 0.17 / 0.40, 10310 0.13 / 0.26, 10370 0.14 / 0.22, 10400 0.06 / 0.09 (heat as on sheet 71b, before the critic asks).']
top = 6 + 13 * len(heads)
S = Image.new('RGB', (960, top + 540 + 270 + 270), (18, 18, 20)); d = ImageDraw.Draw(S)
for i, h in enumerate(heads): d.text((6, 3 + 13 * i), h, font=F(10), fill=(235, 235, 235))
def tile(p, box, x, y, lab):
    im = Image.open(p).convert('RGB')
    if box: im = im.crop(box)
    S.paste(im, (x, y))
    for k, line in enumerate(lab.split('//')):
        w = int(d.textlength(line, font=F(11))) + 8; d.rectangle((x, y + 15 * k, x + w, y + 15 * k + 15), fill=(0, 0, 0)); d.text((x + 4, y + 15 * k + 1), line, font=F(11), fill=(255, 255, 0))
A = (470, 70, 950, 340); B = (420, 230, 900, 500)
tile('s47/k12/f10370.png', None, 0, top, 'film frame 10370 (the press), mine, draft 960, whole frame')
tile('s47/k12/f10310.png', A, 0, top + 540, 'film frame 10310, mine, draft 960//cut 480 by 270: the smoke and the words')
tile('s47/k12/f10250.png', A, 480, top + 540, 'film frame 10250, mine, draft 960//same cut')
tile('s47/k12/f10310.png', B, 0, top + 810, 'film frame 10310, mine, draft 960//cut 480 by 270: the button and the ground below')
tile('s47/b14/f10310.png', B, 480, top + 810, 'film frame 10310, join cb4be3a6, draft 960//same cut')
S.save('sheet71c.png'); print(S.size, S.size[0] * S.size[1] / 1e6)
