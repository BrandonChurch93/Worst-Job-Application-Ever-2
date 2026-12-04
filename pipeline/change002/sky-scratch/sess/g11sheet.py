from PIL import Image, ImageDraw, ImageFont
D='/tmp/sess/G11/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
W=1140; LH=20; CH=220
LAB={'a':'(a) sound bar showing','b':'(b) 1.5 s after the click on Accept'}
def sheet(rows, out):
    H=len(rows)*(CH+LH)
    s=Image.new('RGB',(W,H),(250,250,250)); d=ImageDraw.Draw(s)
    y=0
    for (name,tag,what) in rows:
        im=Image.open(f'{D}{name}-{tag}.png').convert('RGB'); w,h=im.size
        d.rectangle([0,y,W,y+LH-1], fill=(40,40,40))
        if w>=1120:
            d.text((6,y+3), f'{w}x{h} {what} {LAB[tag]}: lowest 220 px, left 700 px | right 420 px, real size', font=FB, fill=(255,255,255))
            s.paste(im.crop((0,h-CH,700,h)),(6,y+LH)); s.paste(im.crop((w-420,h-CH,w,h)),(714,y+LH))
            d.line([710,y+LH,710,y+LH+CH], fill=(200,0,0), width=2)
        else:
            d.text((6,y+3), f'{w}x{h} {what} {LAB[tag]}: lowest 220 px, whole width (left 700 and right 420 overlap), real size', font=FB, fill=(255,255,255))
            s.paste(im.crop((0,h-CH,w,h)),(6,y+LH))
        y+=CH+LH
    print(out, s.size, s.size[0]*s.size[1]); s.save(D+out)
sheet([('1920x1080-foot','a','foot'),('1920x1080-foot','b','foot'),('960x540-foot','a','foot'),('960x540-foot','b','foot')],'order-g11-foot.png')
sheet([('1920x1080-half','a','halfway (comparison table)'),('1920x1080-half','b','halfway (comparison table)')],'order-g11-half.png')
s=Image.new('RGB',(960,2*(540+LH)),(250,250,250)); d=ImageDraw.Draw(s); y=0
for tag in ('a','b'):
    im=Image.open(f'{D}1920x1080-foot-{tag}.png').convert('RGB').resize((960,540), Image.LANCZOS)
    d.rectangle([0,y,960,y+LH-1], fill=(40,40,40)); d.text((6,y+3), f'1920x1080 foot {LAB[tag]}: whole window, reduced to 960 wide', font=FB, fill=(255,255,255))
    s.paste(im,(0,y+LH)); y+=540+LH
print('order-g11-whole.png', s.size, s.size[0]*s.size[1]); s.save(D+'order-g11-whole.png')
