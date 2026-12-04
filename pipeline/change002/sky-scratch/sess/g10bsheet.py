from PIL import Image, ImageDraw, ImageFont
D='/tmp/sess/G10/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
cuts=[(360,640,150,436),(390,844,243,547),(414,896,262,580)]
W=10+sum(c[0]+14 for c in cuts); CH=max(c[3]-c[2] for c in cuts)
H=2*(CH+40)+4
s=Image.new('RGB',(W,H),(250,250,250)); d=ImageDraw.Draw(s)
def half(tag,y0,title):
    d.rectangle([0,y0,W,y0+17], fill=(40,40,40)); d.text((8,y0+1), title, font=FB, fill=(255,255,255))
    x=10
    for (w,h,a,b) in cuts:
        im=Image.open(f'{D}{tag}-{w}x{h}-s1.png').convert('RGB').crop((0,a,w,b))
        d.text((x,y0+21), f'{w}x{h}, step 1, y {a} to {b}, real size', font=F, fill=(0,0,0))
        s.paste(im,(x,y0+38)); d.rectangle([x-1,y0+37,x+w,y0+38+im.height], outline=(150,150,150))
        x+=w+14
half('sign',0,"SKIP_NARROW 'sign': the skip control shown by hand")
half('line',CH+42,"SKIP_NARROW 'line' (the setting now): the skip control shown by hand")
print(s.size, s.size[0]*s.size[1]); s.save(D+'order-g10b.png')
