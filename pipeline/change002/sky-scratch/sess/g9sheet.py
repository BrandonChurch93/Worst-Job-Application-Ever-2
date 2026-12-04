from PIL import Image, ImageDraw, ImageFont
D='/tmp/sess/G9/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
cuts=[(360,640,176,436,'83.8'),(390,844,269,547,'55.8'),(414,896,288,580,'33.4')]
W=10+sum(c[0]+14 for c in cuts); CH=max(c[3]-c[2] for c in cuts)
H=2*(CH+52)+4
s=Image.new('RGB',(W,H),(250,250,250)); d=ImageDraw.Draw(s)
def half(tag,y0,title,after):
    d.rectangle([0,y0,W,y0+17], fill=(40,40,40)); d.text((8,y0+1), title, font=FB, fill=(255,255,255))
    x=10
    for (w,h,a,b,ov) in cuts:
        im=Image.open(f'{D}{tag}-{w}x{h}-s1.png').convert('RGB').crop((0,a,w,b))
        d.text((x,y0+21), f'{w}x{h}, step 1, y {a} to {b}, real size', font=F, fill=(0,0,0))
        d.text((x,y0+35), 'row past the window: ' + ('0 px' if after else ov+' px'), font=F, fill=(0,0,0))
        s.paste(im,(x,y0+52)); d.rectangle([x-1,y0+51,x+w,y0+52+im.height], outline=(150,150,150))
        x+=w+14
half('before',0,'BEFORE (a246ee91): the skip control shown by hand, the window cuts the row',False)
half('after',CH+56,'AFTER: the skip control shown by hand, its words kept as its name',True)
print(s.size, s.size[0]*s.size[1]); s.save(D+'order-g9-narrow.png')
