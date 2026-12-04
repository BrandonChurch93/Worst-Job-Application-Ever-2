L=/tmp/r10/j18.log
python3 - > /tmp/r10/sheet3-build.txt 2>&1 <<'P'
from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
H=22; C=18; B=126
s=Image.new('RGB',(960,H+2*(2*B+2+C)),(255,255,255)); d=ImageDraw.Draw(s)
d.text((4,4),"Draft 960 wide, rows 0 to 125 at real size. In each pair: above, Thursday's settings drawn by wiring (five discs); below, the copy (four discs, spaced).",fill=(0,0,0),font=font)
y=H
for f in (3480,3830):
    for w in ('T','S'):
        s.paste(Image.open('/tmp/fl/sd-pb5-%s/f%06d.png'%(w,f)).convert('RGB').crop((0,0,960,B)),(0,y)); y+=B+(2 if w=='T' else 0)
    d.text((4,y+2),'Played frame %d'%f,fill=(0,0,0),font=font); y+=C
s.save('/tmp/r10/send/row-true-sheet-3-band-3480-3830.png',optimize=True); print(s.size)
P
echo "EXIT sheet3-build $? $(date -u)" >> $L
