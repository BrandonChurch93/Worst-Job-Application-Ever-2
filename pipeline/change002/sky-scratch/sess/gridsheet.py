from PIL import Image, ImageDraw, ImageFont
import sys
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
out=sys.argv[1]; cols=int(sys.argv[2]); tw=int(sys.argv[3]); frames=[int(x) for x in sys.argv[4].split(',')]; rows=list(zip(sys.argv[5::2],sys.argv[6::2]))
th=round(tw*9/16); LB=16; G=2
bands=[frames[i:i+cols] for i in range(0,len(frames),cols)]
W=cols*(tw+G)-G; H=len(bands)*len(rows)*(th+LB)
s=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(s)
y=0
for band in bands:
    for tag,lab in rows:
        for c,f in enumerate(band):
            im=Image.open(f'K/{tag}-f{f}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
            s.paste(im,(c*(tw+G),y+LB)); d.text((c*(tw+G)+3,y+1),f'{f} {lab}',font=font,fill=(235,235,235))
        y+=th+LB
s.save(out); print(out,s.size,round(s.size[0]*s.size[1]/1e6,3))
