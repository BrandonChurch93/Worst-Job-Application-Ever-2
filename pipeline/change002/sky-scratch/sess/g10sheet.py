from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
W=1250; HH=436
s=Image.new('RGB',(W,2*HH),(250,250,250)); d=ImageDraw.Draw(s)
def tile(path, box, x, y, scale=None):
    im=Image.open(path).convert('RGB').crop(box)
    if scale: im=im.resize(scale, Image.LANCZOS)
    s.paste(im,(x,y)); d.rectangle([x-1,y-1,x+im.width,y+im.height], outline=(150,150,150))
def half(pre, y0, title):
    d.rectangle([0,y0,W,y0+17], fill=(40,40,40)); d.text((8,y0+1), title, font=FB, fill=(255,255,255))
    y=y0+34
    d.text((10,y-14),'1920x1080, scroll 0, the sound bar shown: x 0 to 660, y 910 to 1080, real size',font=F,fill=(0,0,0))
    tile(pre+'-1920x1080-top-notice.png',(0,910,660,1080),10,y)
    d.text((680,y-14),'1920x1080, scroll 0, the bar gone: x 0 to 560, y 910 to 1080, real size',font=F,fill=(0,0,0))
    tile(pre+'-1920x1080-top.png',(0,910,560,1080),680,y)
    y2=y+170+20
    d.text((10,y2-14),'960x540, scroll 0: bar shown, then bar gone',font=F,fill=(0,0,0))
    tile(pre+'-960x540-top-notice.png',(0,440,400,540),10,y2)
    tile(pre+'-960x540-top.png',(0,440,400,540),10,y2+104)
    d.text((420,y2-14),'960x540, the foot of the page, real size',font=F,fill=(0,0,0))
    tile(pre+'-960x540-foot.png',(0,400,400,540),420,y2)
    d.text((830,y2-14),'1920x1080, the foot, x 0 to 820, y 780 to 1080, half size',font=F,fill=(0,0,0))
    tile(pre+'-1920x1080-foot.png',(0,780,820,1080),830,y2,(410,150))
half('/tmp/sess/G8/after',0,"DARK capsule, the bar's words at its edge (G8, 466dac7a)")
half('/tmp/sess/G10/pale',HH,"WHITE capsule, the bar's gap for the row (G10 base, 24fbe3d1)")
print(s.size,s.size[0]*s.size[1]); s.save('/tmp/sess/G10/order-g10a.png')
