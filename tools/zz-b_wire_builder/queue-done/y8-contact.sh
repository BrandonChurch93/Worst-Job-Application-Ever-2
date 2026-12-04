L=/tmp/r10/j18.log
python3 - > /tmp/r10/contact-build.txt 2>&1 <<'P'
from PIL import Image, ImageDraw, ImageFont
import glob, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
fs=sorted(glob.glob('/tmp/r10/row-proof-kept/*-T-small.png'))
fs=[f for f in fs if Image.open(f).size==(240,135)]
for part in range(0,len(fs),40):
    g=fs[part:part+40]; rows=(len(g)+7)//8
    s=Image.new('RGB',(8*242,rows*151),(255,255,255)); d=ImageDraw.Draw(s)
    for i,f in enumerate(g):
        x,y=(i%8)*242,(i//8)*151; s.paste(Image.open(f).convert('RGB'),(x,y)); d.text((x+4,y+136),os.path.basename(f)[:6].lstrip('0'),fill=(0,0,0),font=font)
    s.save('/tmp/r10/row-proof-kept/contact-%d.png'%(part//40+1)); print(s.size,len(g))
P
echo "EXIT contact-build $? $(date -u)" >> $L
