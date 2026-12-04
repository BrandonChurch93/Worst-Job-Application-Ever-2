# arcsheet.py OUT DIR TAG JOIN "lens text"  : the arc 9045 to 9068. Whole frame 9045 with the path of his middle as a line (from the choreography, fitted to
# the white card's middle on the drawn frames), and 9050 to 9068 every second frame at real size.
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont
import numpy as np
out, d, tag, join, lens = sys.argv[1:6]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
P=json.load(open('/tmp/fx/pts.json'))
arc={}
for l in open('/tmp/fx/arc.out'):
    w=l.split()
    if len(w)>4 and w[1]=='mid': arc[int(w[0])]=(float(w[2]),float(w[3]))
def path(f): return f'{d}/{tag}-f00{f}.png'
have=[f for f in range(9045,9069) if os.path.exists(path(f))]
# the white card's middle on each drawn frame
cen={}
for f in have:
    a=np.asarray(Image.open(path(f)).convert('RGB')).astype(int); m=(a.min(axis=2)>232); m[:30]=False; m[440:]=False
    ys,xs=np.nonzero(m)
    if len(xs)<300: continue
    # keep the largest blob near the predicted place only after a first fit; here: median
    cen[f]=(float(np.median(xs)),float(np.median(ys)),len(xs))
fs=sorted(cen)
X=np.array([arc[f][0] for f in fs]); H=np.array([arc[f][1] for f in fs]); SX=np.array([cen[f][0] for f in fs]); SY=np.array([cen[f][1] for f in fs])
ax,bx=np.polyfit(X,SX,1); ay,by=np.polyfit(H,SY,1)
res=[(f,round(float(ax*arc[f][0]+bx-cen[f][0]),1),round(float(ay*arc[f][1]+by-cen[f][1]),1)) for f in fs]
print('fit px at 960 per page px: x %.3f, up %.3f'%(ax,ay)); print('residuals (frame, dx, dy):',res)
S=lambda x,h:(ax*x+bx, ay*h+by)
HD=70; W=1440; CH=188
sh=Image.new('RGB',(W,HD+540+CH),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),f'STRIP 1p. THE ARC, 9045 to 9068, DRAFT (2 samples), 960x540, side lens {lens}. Frames of my LOCAL JOIN id {join} (cb4be3a6 + boss 0b27b352 + boss scratch 14 + trial fist + rim hook); cb4be3a6 has no such frames.',fill=(255,255,255),font=FS)
dr.text((6,18),'Left: 9045 WHOLE with the path of his MIDDLE 9045 to 9068 as a line (from the choreography, fitted to the white card on the drawn frames; a dot a frame, numbered). He is bowed by lean and limbs alone (no bow in the figure yet).',fill=(255,255,255),font=FS)
dr.text((6,34),'Right and below: 9050 to 9068 every second frame at REAL SIZE (240 px wide cuts, x y of the cut written). Lands 9064, sinks 9065, off the floor 9066. No star on 9045: four sparks off the plate.',fill=(255,255,255),font=FS)
dr.text((6,52),"trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky's edge line on the fist cut to a quarter)",fill=(255,220,120),font=F)
im=Image.open(path(9045)).convert('RGB'); sh.paste(im,(0,HD)); 
pts=[S(*arc[f]) for f in range(9045,9069)]
pts=[(x,y+HD) for x,y in pts]
dr.line(pts,fill=(0,255,255),width=1)
for i,f in enumerate(range(9045,9069)):
    x,y=pts[i]; dr.ellipse((x-2,y-2,x+2,y+2),outline=(255,255,0))
    if f in (9045,9048,9052,9056,9060,9064,9065,9066,9068): 
        t=str(f); ty=y-18 if f<9064 or f>=9066 else y+6; dr.rectangle((x-16,ty,x+18,ty+12),fill=(0,0,0)); dr.text((x-15,ty),t,fill=(255,255,0),font=FS)
dr.rectangle((0,HD,60+8*30,HD+17),fill=(0,0,0)); dr.text((4,HD+1),'9045 whole (film frame), path to 9068',fill=(255,255,0),font=FB)
crops=[9050,9052,9054,9056,9058,9060,9062,9064,9066,9068]
slots=[(960,HD,240,270),(1200,HD,240,270),(960,HD+270,240,270),(1200,HD+270,240,270)]+[(i*240,HD+540,240,CH) for i in range(6)]
for f,(ox,oy,cw,ch) in zip(crops,slots):
    if not os.path.exists(path(f)): continue
    im=Image.open(path(f)).convert('RGB'); p=P[str(f)]
    px=[S(x,h) for x,h in p['hands']+p['feet']]+[S(*arc[f])]
    x0=int((min(q[0] for q in px)+max(q[0] for q in px))/2-cw/2); y0=int((min(q[1] for q in px)+max(q[1] for q in px))/2-ch/2)
    x0=max(0,min(960-cw,x0)); y0=max(0,min(540-ch,y0))
    sh.paste(im.crop((x0,y0,x0+cw,y0+ch)),(ox,oy)); t=f'{f}  x {x0} y {y0}'
    dr.rectangle((ox,oy,ox+8*len(t)+8,oy+17),fill=(0,0,0)); dr.text((ox+4,oy+1),t,fill=(255,255,0),font=FB); dr.rectangle((ox,oy,ox+cw-1,oy+ch-1),outline=(60,60,60))
sh.save(out); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP', os.path.getsize(out))
