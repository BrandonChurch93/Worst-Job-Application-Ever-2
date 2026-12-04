import sys, json
sys.path.insert(0,'/tmp/o600')
from measure import measure
from PIL import Image, ImageDraw, ImageFont
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed.ttf'
f=lambda p,s: ImageFont.truetype(p,s)
cfg=json.load(open(sys.argv[1]))
W=1500; M=20; TOP=12; TW=720; TH=405; CW=240; CH=150
sides=[]
for s in cfg['sides']:
    m=[measure(s['file'],t) for t in (130,150,170)]
    s['m']=m[1]; s['span']=(min(x['long'] for x in m),max(x['long'] for x in m)); sides.append(s)
ratio=sides[1]['m']['long']/sides[0]['m']['long']
probe=ImageDraw.Draw(Image.new('RGB',(10,10)))
def wrap(text,font,width):
    out=[]; line=''
    for w in text.split(' '):
        t=(line+' '+w).strip()
        if probe.textlength(t,font=font)<=width: line=t
        else: out.append(line); line=w
    if line: out.append(line)
    return out
blocks=[]
for s in sides:
    L=round(s['m']['long'])
    rows=[(f(B,17),f"His length along his long axis: {L} px"),
          (f(R,13),f"MEASURED: his white pixels inside the dark dish on the 960x540 picture, their span along their own main axis ({s["span"][0]:.1f} to {s["span"][1]:.1f} px over three cut-offs)."),
          (f(R,13),f"Switch: pinballRest.view = \"{s['view']}\". {s['switchnote']}"),
          (f(R,13),"Commit bd814772 with the overlay 8c0d9379, Step 2 out, draft setting."),
          (f(R,13),s['frame']),
          (f(R,13),s['pose'])]
    lines=[]
    for font,t in rows:
        for i,l in enumerate(wrap(t,font,TW-CW-14)): lines.append((font,l,i==0))
    blocks.append(lines)
def height(lines):
    h=0
    for font,l,first in lines: h+=(5 if first and h else 0)+font.size+5
    return h
foot=wrap(cfg['foot'],f(R,13),W-2*M)
bh=max(CH+20,max(height(b) for b in blocks)); print('bh',bh,[height(b) for b in blocks],[len(b) for b in blocks],'foot',len(foot))
y0=TOP; title=f(B,22); sub=f(R,15)
H=y0+30+24+26+TH+10+bh+12+len(foot)*18+TOP
img=Image.new('RGB',(W,H),(250,250,248)); d=ImageDraw.Draw(img)
assert d.textlength(cfg['title'],font=title)<=W-2*M, d.textlength(cfg['title'],font=title)
d.text((M,y0),cfg['title'],font=title,fill=(20,20,20))
subt=f"Both pictures 960x540 from the film, shown here at three quarters size (720x405); under each, him at real size. Near is {ratio:.2f} times the leaning length (MEASURED)."
assert d.textlength(subt,font=sub)<=W-2*M, d.textlength(subt,font=sub)
d.text((M,y0+32),subt,font=sub,fill=(60,60,60))
for i,s in enumerate(sides):
    x=M+i*(TW+M); y=y0+60
    hd=f(B,16); assert d.textlength(s['head'],font=hd)<=TW
    d.text((x,y),s['head'],font=hd,fill=(20,20,20)); y+=26
    src=Image.open(s['file']).convert('RGB'); assert src.size==(960,540)
    img.paste(src.resize((TW,TH),Image.LANCZOS),(x,y)); d.rectangle((x-1,y-1,x+TW,y+TH),outline=(120,120,120)); y+=TH+10
    cx,cy=s['m']['centre']; cx0=int(min(max(cx-CW/2,0),960-CW)); cy0=int(min(max(cy-CH/2,0),540-CH))
    img.paste(src.crop((cx0,cy0,cx0+CW,cy0+CH)),(x,y)); d.rectangle((x-1,y-1,x+CW,y+CH),outline=(120,120,120))
    cap=f"Real size, {CW}x{CH} px of the picture"; d.text((x,y+CH+3),cap,font=f(R,12),fill=(90,90,90))
    ty=y; tx=x+CW+14; first=True
    for font,l,head in blocks[i]:
        if head and not first: ty+=5
        first=False
        assert d.textlength(l,font=font)<=TW-CW-14
        d.text((tx,ty),l,font=font,fill=(20,20,20)); ty+=font.size+5
    assert ty<=y0+60+26+TH+10+bh
yf=y0+60+26+TH+10+bh+12
for l in foot: d.text((M,yf),l,font=f(R,13),fill=(40,40,40)); yf+=18
assert yf<=H
assert W*H<=1150000,(W,H)
img.save(cfg['out'],optimize=True)
print(cfg['out'],img.size,round(W*H/1e6,3),'MP','lengths',[s['m']['long'] for s in sides],'spans',[s['span'] for s in sides],'ratio',round(ratio,3))
