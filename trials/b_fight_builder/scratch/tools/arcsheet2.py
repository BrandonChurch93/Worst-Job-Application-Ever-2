# arcsheet2.py DIR TAG JOIN "lens"  -> sheets/1p-a-arc-path.png (9045 whole with the path; 9056 whole) and sheets/1p-b-arc-frames.png (9062 whole; cuts at real size)
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
d, tag, join, lens = sys.argv[1:5]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
P=json.load(open('/tmp/fx/pts.json')); arc={}
for l in open('/tmp/fx/arc.out'):
    w=l.split()
    if len(w)>4 and w[1]=='mid': arc[int(w[0])]=(float(w[2]),float(w[3]))
path=lambda f:f'{d}/{tag}-f00{f}.png'
have=[f for f in range(9045,9069) if os.path.exists(path(f))]; cen={}
for f in have:
    a=np.asarray(Image.open(path(f)).convert('RGB')).astype(int); m=(a.min(axis=2)>232); m[:30]=False; m[440:]=False; ys,xs=np.nonzero(m)
    if len(xs)>=300 and f!=9065: cen[f]=(float(np.median(xs)),float(np.median(ys)))
fs=sorted(cen); ax,bx=np.polyfit([arc[f][0] for f in fs],[cen[f][0] for f in fs],1); ay,by=np.polyfit([arc[f][1] for f in fs],[cen[f][1] for f in fs],1)
S=lambda x,h:(ax*x+bx, ay*h+by)
MAND="trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky's edge line on the fist cut to a quarter)"
JOIN=f'DRAFT (2 samples), 960x540, side lens {lens}. Frames of my LOCAL JOIN id {join} (cb4be3a6 + boss 0b27b352 + boss scratch 14 + trial fist + rim hook); cb4be3a6 has no such frames.'
def label(dr,ox,oy,t): dr.rectangle((ox,oy,ox+8*len(t)+8,oy+17),fill=(0,0,0)); dr.text((ox+4,oy+1),t,fill=(255,255,0),font=FB)
HD=70
# sheet a
sh=Image.new('RGB',(960,HD+1080),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),'STRIP 1p-a. THE ARC 9045 to 9068: the path of his MIDDLE as a line on 9045 whole; 9056 whole. Not committed, not pushed.',fill=(255,255,255),font=FS)
dr.text((6,18),JOIN[:150],fill=(255,255,255),font=FS); dr.text((6,34),JOIN[150:]+' Path: from the choreography, fitted to the white card on the 15 drawn frames; a dot a frame.',fill=(255,255,255),font=FS)
dr.text((6,52),MAND,fill=(255,220,120),font=F)
sh.paste(Image.open(path(9045)).convert('RGB'),(0,HD)); sh.paste(Image.open(path(9056)).convert('RGB'),(0,HD+540))
pts=[(S(*arc[f])[0],S(*arc[f])[1]+HD) for f in range(9045,9069)]; dr.line(pts,fill=(0,255,255),width=1)
for i,f in enumerate(range(9045,9069)):
    x,y=pts[i]; dr.ellipse((x-2,y-2,x+2,y+2),outline=(255,255,0))
    if f in (9045,9048,9052,9056,9060,9064,9066,9068):
        tx,ty={9064:(x-44,y+4),9066:(x-44,y-6),9068:(x-44,y-8),9060:(x-44,y-6)}.get(f,(x-15,y-18)); dr.rectangle((tx-1,ty,tx+33,ty+12),fill=(0,0,0)); dr.text((tx,ty),str(f),fill=(255,255,0),font=FS)
label(dr,0,HD,'9045 whole; the path 9045 to 9068 (lands 9064, sinks 9065, leaps 9066)'); label(dr,0,HD+540,'9056 whole')
sh.save('sheets/1p-a-arc-path.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP')
# sheet b
sh=Image.new('RGB',(1200,HD+540+270),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),'STRIP 1p-b. THE ARC: 9062 whole; 9050 to 9068 every second frame at REAL SIZE (9056 whole is on 1p-a). x y of each cut written. Not committed, not pushed.',fill=(255,255,255),font=FS)
dr.text((6,18),JOIN[:150],fill=(255,255,255),font=FS); dr.text((6,34),JOIN[150:]+' Bowed by lean and limbs alone (no bow in the figure yet). Lands 9064, off the floor 9066.',fill=(255,255,255),font=FS)
dr.text((6,52),MAND,fill=(255,220,120),font=F)
sh.paste(Image.open(path(9062)).convert('RGB'),(0,HD)); label(dr,0,HD,'9062 whole')
slots=[(9050,960,HD,240,270),(9052,960,HD+270,240,270)]+[(f,i*200,HD+540,200,270) for i,f in enumerate([9054,9058,9060,9064,9066,9068])]
for f,ox,oy,cw,ch in slots:
    im=Image.open(path(f)).convert('RGB'); p=P[str(f)]
    mx,mh=arc[f]; px=[S(x,h) for x,h in p['hands']+p['feet']]+[S(mx-40,mh-40),S(mx+40,mh+40)]
    lo=min(q[0] for q in px)-16; hi=max(q[0] for q in px)+16; x0=int((lo+hi)/2-cw/2); y0=int((min(q[1] for q in px)+max(q[1] for q in px))/2-ch/2+6)
    x0=max(0,min(960-cw,x0)); y0=max(0,min(540-ch,y0))
    sh.paste(im.crop((x0,y0,x0+cw,y0+ch)),(ox,oy)); label(dr,ox,oy,f'{f}  x {x0} y {y0}'); dr.rectangle((ox,oy,ox+cw-1,oy+ch-1),outline=(60,60,60))
    print(f,'box wide',round(hi-lo),'cut',cw)
sh.save('sheets/1p-b-arc-frames.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP')
