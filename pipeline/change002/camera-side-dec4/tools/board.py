import sys, json, textwrap
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=ImageFont.truetype(F,12); fb=ImageFont.truetype(FB,13); fs=ImageFont.truetype(F,11)
rows=json.load(open('/tmp/k1/board.json'))
W=1090; TW,TH=256,144; RH=148; HEAD=52; FOOT=rows['footh']
H=HEAD+RH*len(rows['rows'])+FOOT
im=Image.new('RGB',(W,H),(18,18,20)); d=ImageDraw.Draw(im)
def wrap(txt,font,width):
    out=[]
    for para in txt.split('\n'):
        line=''
        for w in para.split(' '):
            t=(line+' '+w).strip()
            if d.textlength(t,font=font)<=width: line=t
            else: out.append(line); line=w
        out.append(line)
    return out
y=6
for l in wrap(rows['head'],fs,W-16): d.text((8,y),l,font=fs,fill=(200,200,205)); y+=14
for i,r in enumerate(rows['rows']):
    y0=HEAD+i*RH
    for j,t in enumerate(r['thumbs']):
        p=Image.open(t['file']).convert('RGB').resize((TW,TH),Image.LANCZOS)
        x0=6+j*(TW+6); im.paste(p,(x0,y0))
        d.rectangle((x0,y0,x0+46,y0+14),fill=(0,0,0)); d.text((x0+3,y0+1),t['label'],font=fs,fill=(255,255,255))
        for m in t.get('marks',[]):
            d.rectangle((x0+m[0],y0+m[1],x0+m[2],y0+m[3]),outline=(255,60,200),width=2); d.text((x0+m[0]+3,y0+m[1]+2),m[4],font=fs,fill=(255,60,200))
    x=6+2*(TW+6)+4; yy=y0
    d.text((x,yy),r['title'],font=fb,fill=(255,255,255)); yy+=17
    for l in wrap(r['text'],f,W-x-8): d.text((x,yy),l,font=f,fill=(215,215,220)); yy+=14.5
y=HEAD+RH*len(rows['rows'])+2
for l in wrap(rows['foot'],fs,W-16): d.text((8,y),l,font=fs,fill=(200,200,205)); y+=13.5
im.save(sys.argv[1]); print(im.size, im.size[0]*im.size[1]/1e6, 'last text y', y, 'H', H)
