from PIL import Image, ImageDraw, ImageFont
D='/tmp/sess/G8/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
W,H=1400,820
s=Image.new('RGB',(W,H),(250,250,250))
d=ImageDraw.Draw(s)
def tile(name, box, x, y, scale=None):
    im=Image.open(D+name).convert('RGB')
    if box: im=im.crop(box)
    if scale: im=im.resize(scale, Image.LANCZOS)
    s.paste(im,(x,y)); d.rectangle([x-1,y-1,x+im.width,y+im.height], outline=(150,150,150))
def half(tag, y0, title):
    d.rectangle([0,y0,W,y0+17], fill=(40,40,40)); d.text((8,y0+1), title, font=FB, fill=(255,255,255))
    y=y0+34
    d.text((10,y-14), 'Point 1, 1920x1080, scroll 0, lower left at real size', font=F, fill=(0,0,0))
    tile(f'{tag}-1920x1080-top.png', (0,880,560,1080), 10, y)
    d.text((580,y-14), 'Point 1, 960x540, scroll 0 (above) and the foot (below), real size', font=F, fill=(0,0,0))
    tile(f'{tag}-960x540-top.png', (0,440,420,540), 580, y)
    tile(f'{tag}-960x540-foot.png', (0,444,420,540), 580, y+104)
    d.text((1010,y-14), 'Point 2, the film not begun, 960x540, real size', font=F, fill=(0,0,0))
    tile(f'{tag}-960x540-film.png', (290,112,670,312), 1010, y)
    y2=y+200+20
    d.text((10,y2-14), 'Point 2, the row on step 1 with the skip control: 1920 wide; 960 wide; 1920 wide with the keyboard focus', font=F, fill=(0,0,0))
    tile(f'{tag}-hd-skip.png', (100,0,720,58), 10, y2)
    tile(f'{tag}-preview-skip.png', (40,0,500,32), 10, y2+62)
    tile(f'{tag}-hd-skip-focus.png', (100,2,720,56), 10, y2+98)
    d.text((650,y2-14), 'Point 2, the film not begun, 1920x1080 at 266x150', font=F, fill=(0,0,0))
    tile(f'{tag}-1920x1080-film.png', None, 650, y2, (266,150))
    d.text((970,y2-14), 'Point 1, 1920x1080, the foot of the page, lower left at half size', font=F, fill=(0,0,0))
    tile(f'{tag}-1920x1080-foot.png', (0,780,840,1080), 970, y2, (420,150))
half('before', 0, 'BEFORE (39a018de)')
half('after', 410, 'AFTER (point 1: 4714fe02; point 2: 466dac7a)')
print(s.size, s.size[0]*s.size[1])
s.save(D+'order-g8.png')
