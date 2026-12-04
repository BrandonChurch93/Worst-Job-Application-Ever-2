from PIL import Image, ImageDraw, ImageFont
K='/tmp/sess/K/'
pan=Image.open('/tmp/cc_j97/out/work/captions-l3/016-boss.unfold.B1-0.png').convert('RGBA')
low=Image.new('RGBA',pan.size,(0,0,0,0)); low.paste(pan,(0,108))
fr=[('zn11-f7075',7075),('zn12-f7090',7090),('zn14-f7150',7150)]
CW,CH,X0,Y0=660,230,0,310
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
H=56+len(fr)*(CH+26)+10
sh=Image.new('RGB',(CW*2+20,H),'white'); d=ImageDraw.Draw(sh)
d.text((6,4),'z66 DRAFT, not laid, not built: B1 "Two-factor authentication engages." Left: as laid (box 351.9 382.5 256.3 31.5). Right: the boss page\'s low place (351.9 490.5).',fill='black',font=f)
d.text((6,24),'Crops at real size of the 960x540 frame, x 0 to 660, y 310 to 540. My copy (a4eee659 + overlay + one field), stills of 03:51Z; the panel\'s own picture pasted on by script.',fill='black',font=f)
y=52
for name,n in fr:
    base=Image.open(K+name+'.png').convert('RGBA')
    for j,(ov,lab) in enumerate(((pan,'as laid, y 382.5'),(low,'low place, y 490.5'))):
        im=Image.alpha_composite(base,ov).convert('RGB').crop((X0,Y0,X0+CW,Y0+CH))
        x=j*(CW+20)
        d.text((x+4,y),f'played {n}, {lab}',fill='black',font=f)
        sh.paste(im,(x,y+22))
    y+=CH+26
sh.save('/tmp/sess/z66-b1-low.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6)
