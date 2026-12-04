# sheet 131: Thursday's 12796 and 12854 beside the scratch pictures with the ash layer hidden; words at five times and at real size
from PIL import Image, ImageDraw, ImageFont
import numpy as np
FN='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; F=ImageFont.truetype(FN,13); FB=ImageFont.truetype(FN,15)
W=(255,255,255); G=(170,170,170)
X0,Y0,X1,Y1=566,81,754,115; cw,ch=X1-X0,Y1-Y0; K=5
T='/tmp/slice-12226/frames/f-%05d.png'; A='/tmp/p197-%d-ASHOFF.png'
rows=[(12796,'the mote'),(12854,'the mark on the last t')]
gap=12; colw=cw*K; Wd=2*colw+3*gap; head=62; rowh=20+ch*K+6+ch+22
im=Image.new('RGB',(Wd,head+2*rowh+4),(17,17,17)); d=ImageDraw.Draw(im)
d.text((gap,6),'SHEET 131. The words Click to submit: THURSDAY (left) beside a SCRATCH with one layer hidden (right). Tree: laid head bd814772 with settings file 8c0d9379, draft 960 by 540, the film\'s own light (day back).',font=FB,fill=W)
d.text((gap,26),'LEFT: Thursday\'s session pictures (session begun at played 12226), as they ride in the film. RIGHT: A SCRATCH PICTURE, the falling ash layer hidden, never committed, IN NO FILM (fresh session at the frame).',font=F,fill=W)
d.text((gap,43),'Each: draft x %d to %d, y %d to %d at five times (every px as it is), and at real size below it. Ring (grey) on Thursday\'s only. Counts: px in this cut where Thursday differs from the scratch by over 12 levels.'%(X0,X1,Y0,Y1),font=F,fill=G)
out=[]
for r,(n,what) in enumerate(rows):
    t=Image.open(T%n).convert('RGB').crop((X0,Y0,X1,Y1)); a=Image.open(A%n).convert('RGB').crop((X0,Y0,X1,Y1))
    df=np.abs(np.asarray(t).astype(int)-np.asarray(a).astype(int)).max(axis=2); m=df>12; ys,xs=np.nonzero(m)
    cnt=int(m.sum()); big=int(df.max())
    bx=(int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())) if cnt else None
    out.append((n,cnt,big,None if not bx else (bx[0]+X0,bx[1]+X0,bx[2]+Y0,bx[3]+Y0)))
    y=head+r*rowh
    for c,(p,lab) in enumerate([(t,'THURSDAY, played %d, five times: %s ringed'%(n,what)),(a,'SCRATCH, played %d, ash layer hidden, in no film, five times'%n)]):
        x=gap+c*(colw+gap)
        d.text((x,y+2),lab,font=F,fill=W)
        im.paste(p.resize((colw,ch*K),Image.NEAREST),(x,y+20)); im.paste(p,(x,y+20+ch*K+6))
        d.text((x+cw+10,y+20+ch*K+6+2),'real size (draft px one to one)',font=F,fill=G)
        if c==0 and bx:
            cx=(bx[0]+bx[1]+1)/2; cy=(bx[2]+bx[3]+1)/2; rad=max(bx[1]-bx[0],bx[3]-bx[2])/2+3.5
            d.ellipse((x+(cx-rad)*K,y+20+(cy-rad)*K,x+(cx+rad)*K,y+20+(cy+rad)*K),outline=G,width=2)
            ry=y+20+ch*K+6; d.ellipse((x+cx-rad-1,ry+cy-rad-1,x+cx+rad+1,ry+cy+rad+1),outline=G,width=1)
            d.text((x+cw+250,ry+2),'ringed: %d px, largest %d levels, x %d to %d, y %d to %d'%(cnt,big,bx[0]+X0,bx[1]+X0,bx[2]+Y0,bx[3]+Y0),font=F,fill=W)
        if c==1:
            d.text((x+cw+250,y+20+ch*K+6+2),'the same place: nothing there',font=F,fill=G)
im.save('/tmp/sheet131-fleck-thursday-beside-ash-hidden.png'); print(im.size,im.size[0]*im.size[1]/1e6,'MP'); print(out)
