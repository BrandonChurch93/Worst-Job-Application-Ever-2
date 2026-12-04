# sheet.py OUT COLS "label=png" ...  : one PNG, at most 1500 wide and 1.15 megapixels, plain labels
import sys
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; cols=int(sys.argv[2]); items=[a.split('=',1) for a in sys.argv[3:]]
rows=(len(items)+cols-1)//cols
W=1494; gap=6; lab=26
cw=(W-gap*(cols-1))//cols; ch=round(cw*9/16)
H=rows*(ch+lab)+gap*(rows-1)
while W*H>1150000:
    cw-=4; ch=round(cw*9/16); W=cw*cols+gap*(cols-1); H=rows*(ch+lab)+gap*(rows-1)
sheet=Image.new('RGB',(W,H),(20,20,20)); d=ImageDraw.Draw(sheet)
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
except Exception: font=ImageFont.load_default()
for i,(l,p) in enumerate(items):
    x=(i%cols)*(cw+gap); y=(i//cols)*(ch+lab+gap)
    im=Image.open(p).convert('RGB').resize((cw,ch),Image.LANCZOS)
    sheet.paste(im,(x,y+lab)); d.text((x+4,y+3),l,fill=(235,235,235),font=font)
sheet.save(out,optimize=True); print(out,sheet.size,sheet.size[0]*sheet.size[1])
