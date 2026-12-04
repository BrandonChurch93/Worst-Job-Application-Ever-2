import sys
from PIL import Image, ImageDraw, ImageFont
head=sys.argv[1]
K='/tmp/sess/K/'
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
except Exception: font=ImageFont.load_default()
def tag(d,x,y,t):
    d.rectangle((x,y,x+d.textlength(t,font=font)+12,y+26),fill=(0,0,0)); d.text((x+6,y+3),t,font=font,fill=(255,255,255))
def open_(t,f): return Image.open(f'{K}{t}-f{f}.png').convert('RGB')
for f,cut in ((8747,(1300,100)),(8178,(1330,10))):
    sh=Image.new('RGB',(700+500,394*2)); d=ImageDraw.Draw(sh)
    for r,(t,name) in enumerate((('r1','before, 44fa6737'),('t5',f'after, {head}'))):
        im=open_(t,f)
        sh.paste(im.resize((700,394)),(0,r*394)); sh.paste(im.crop((cut[0],cut[1],cut[0]+500,cut[1]+394)),(700,r*394))
        tag(d,8,r*394+360,f'frame {f}  {name}  whole picture'); tag(d,708,r*394+360,'cut at real size, 1920 wide')
    sh.save(f'/tmp/sess/send/r3-bolt-{f}.png'); print(sh.size)
sh=Image.new('RGB',(480*3,270*2)); d=ImageDraw.Draw(sh)
for c,f in enumerate((9760,9800,9840)):
    for r,(t,name) in enumerate(((('r1' if f!=9800 else 't1'),('before, 44fa6737' if f!=9800 else 'before, no commit')),('t5',f'after, {head}'))):
        sh.paste(open_(t,f).resize((480,270)),(c*480,r*270)); tag(d,c*480+6,r*270+240,f'{f}  {name}')
sh.save('/tmp/sess/send/r3-ring.png'); print(sh.size)
sh=Image.new('RGB',(720*2,405)); d=ImageDraw.Draw(sh)
for c,f in enumerate((8868,9558)):
    sh.paste(open_('t5',f).resize((720,405)),(c*720,0)); tag(d,c*720+6,372,f'frame {f}  after, {head}')
sh.save('/tmp/sess/send/r3-bolts-other.png'); print(sh.size)
