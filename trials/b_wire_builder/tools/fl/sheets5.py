import json
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f10=ImageFont.truetype(F,10); f12=ImageFont.truetype(F,12); f14=ImageFont.truetype(FB,14); f11=ImageFont.truetype(F,11)
A={int(k):v for k,v in json.load(open('/tmp/fl/a5.json')).items()}
OLD={int(k):v for k,v in json.load(open('/tmp/fl/a3.json')).items()}
D='/tmp/fl/e-looks5'; OUT='/home/user/workspace/wire-notes/'
FOOT="Draft opening 'light', trial stand way E, film only, off by default. Frame numbers of join cb4be3a6. Degrees: the outline's long axis, right of upright, MEASURED on these frames. Line 1's 7.80 s take is a stand-in for timing only."
def strip(groups, title, name, per=15, cw=96, ch=96):
    rows=sum((len(fr)+per-1)//per for _,fr,_ in groups)
    W=per*(cw+2)+2; H=44+len(groups)*20+rows*(ch+15)+22
    im=Image.new('RGB',(W,H),(250,250,250)); d=ImageDraw.Draw(im)
    d.text((6,5),title,font=f14,fill=(0,0,0)); d.text((6,25),"Every frame at true size (one px of the 960 frame is one px here).",font=f12,fill=(40,40,40))
    y=44
    for label,fr,box in groups:
        d.text((6,y+3),label,font=f12,fill=(0,0,0)); y+=20
        for i,f in enumerate(fr):
            c=Image.open('%s/f%06d.png'%(D,f)).convert('RGB').crop(box)
            x=2+(i%per)*(cw+2); yy=y+(i//per)*(ch+15)
            im.paste(c,(x,yy)); a=A[f]
            d.text((x+2,yy+ch+1),'%d  %+.1f'%(f,a['deg']) if a else str(f),font=f10,fill=(0,0,0))
        y+=((len(fr)+per-1)//per)*(ch+15)
    d.text((6,H-18),FOOT,font=f10,fill=(60,60,60))
    im.save(OUT+name); print(name,im.size,im.size[0]*im.size[1]/1e6)
b1=(248,306,344,402); b3=(250,312,338,396); b4=(256,292,344,376)
strip([("LOOK 1, at the headline: in from frame 210, the turn 216 to 224, a little past (227) and back, a small nod (236 to 242), out eased 250 to 259. 0.8 s.",list(range(206,266)),b1)],
      "WAY E, LOOK 1, every frame 206 to 265",'opening-way-e-look1-frames.png')
strip([("LOOK 2, at the button: the turn in, frames 358 to 380",list(range(358,381)),b3),
       ("LOOK 2: the small nod, frames 398 to 428",list(range(398,429)),b3),
       ("LOOK 2: he holds on the button, sets off at 472 and turns as he goes (no turn back to rest first), frames 464 to 492",list(range(464,493)),b4)],
      "WAY E, LOOK 2, every frame of the turn in, the nod and the setting off",'opening-way-e-look2-frames.png',per=16,cw=88,ch=84)
# whole frames
W=960; im=Image.new('RGB',(W,24+540+24+540+20),(250,250,250)); d=ImageDraw.Draw(im)
d.text((6,5),"WAY E, LOOK 1 whole at 960: frame 232 (%.1f degrees right of upright). The old sheet's 252 is now inside the turn back."%A[232]['deg'],font=f12,fill=(0,0,0))
im.paste(Image.open(D+'/f000232.png').convert('RGB'),(0,24))
d.text((6,24+540+5),"WAY E, LOOK 2 whole at 960: frame 408 (%.1f degrees right of upright)."%A[408]['deg'],font=f12,fill=(0,0,0))
im.paste(Image.open(D+'/f000408.png').convert('RGB'),(0,24+540+24))
d.text((6,im.size[1]-16),FOOT[:150],font=f10,fill=(60,60,60))
im.save(OUT+'opening-way-e-looks-whole.png'); print(im.size,im.size[0]*im.size[1]/1e6)
# real size cuts and chart
W=1320; H=24+300+18+330+40; im=Image.new('RGB',(W,H),(250,250,250)); d=ImageDraw.Draw(im)
d.text((6,5),"WAY E: real-size cuts of the 1920 frame (one px is one px): at rest (180), look 1 (232), look 2 (408)",font=f12,fill=(0,0,0))
for i,f in enumerate([180,232,408]):
    c=Image.open('/tmp/fl/e-looks5hd/f%06d.png'%f).convert('RGB').crop((384,554,824,854)); im.paste(c,(i*440,24))
    d.rectangle((i*440+4,28,i*440+84,46),fill=(255,255,255)); d.text((i*440+8,30),'frame %d'%f,font=f12,fill=(0,0,0))
y0=24+300+18; ph=300; x0=50
def X(f): return x0+(f-200)*(W-x0-20)/(495-200)
def Y(a): return y0+ph-20-(a+25)*(ph-40)/(55+25)
for a in range(-20,51,10):
    d.line((x0,Y(a),W-20,Y(a)),fill=(225,225,225) if a else (150,150,150)); d.text((8,Y(a)-6),'%+d'%a,font=f10,fill=(0,0,0))
for a in (22,28): d.line((X(206),Y(a),X(266),Y(a)),fill=(230,150,60))
d.text((X(267),Y(28)-6),'22 to 28',font=f10,fill=(180,100,20))
for f in range(200,496,20): d.line((X(f),y0+ph-20,X(f),y0+ph-16),fill=(0,0,0)); d.text((X(f)-10,y0+ph-14),str(f),font=f10,fill=(0,0,0))
def plot(S,col,r=2):
    ks=sorted(k for k in S if S[k] and 200<=k<=495); last=None
    for k in ks:
        v=S[k]; a=v['deg'] if isinstance(v,dict) else v[0]
        p=(X(k),Y(a))
        if last and last[0]==k-1: d.line((last[1],p),fill=col,width=2)
        else: d.ellipse((p[0]-1,p[1]-1,p[0]+1,p[1]+1),fill=col)
        last=(k,p)
plot(OLD,(150,150,150)); plot(A,(200,30,30))
d.text((x0,y0+2),"Degrees right of upright by frame. Red: this draft. Grey: the draft of the first sheet (commit 95cbcbb7). Gaps are frames not drawn.",font=f11,fill=(0,0,0))
d.text((6,H-18),FOOT,font=f10,fill=(60,60,60))
im.save(OUT+'opening-way-e-looks-cuts-and-angles.png'); print(im.size,im.size[0]*im.size[1]/1e6)
