import sys
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
from sheet76 import font
def wrap(dr,t,w=946):
    out=[];cur=''
    for word in t.split(' '):
        if dr.textlength((cur+' '+word).strip(),font=font(11))>w: out.append(cur); cur=word
        else: cur=(cur+' '+word).strip()
    out.append(cur); return out
def sheet(name,L,A,B,la,lb,hh=128):
    S=Image.new('RGB',(960,hh+A.size[1]+B.size[1]),(16,16,18)); dr=ImageDraw.Draw(S)
    W=[w for t in L for w in wrap(dr,t)]; assert len(W)*14+4<=hh, len(W)
    for i,t in enumerate(W): dr.text((6,2+14*i),t,font=font(11),fill=(240,240,240))
    S.paste(A,(0,hh)); S.paste(B,(0,hh+A.size[1]))
    for y,t in ((hh,la),(hh+A.size[1],lb)):
        dr.rectangle((0,y,len(t)*7+12,y+18),fill=(0,0,0)); dr.text((4,y+2),t,font=font(11),fill=(255,220,150))
    S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,3))
# pair 6 again
A=Image.open('/tmp/s197-9596-S5.png').convert('RGB'); B=Image.open('/tmp/s197-9596-S6.png').convert('RGB')
a=np.asarray(A).astype(int); b=np.asarray(B).astype(int)
d=np.abs(a-b).max(2)
def him(x):
    w=(x.min(2)>150)&(x[...,0]-x[...,2]<80)&(x[...,0]>205); lab,n=ndimage.label(w); sz=ndimage.sum(w,lab,range(1,n+1)); k=int(np.argmax(sz))+1
    return ndimage.binary_fill_holes(lab==k),int(sz[k-1])
mB,bb=him(b); mA,ba=him(a)
print('him with',bb,'him without',ba)
fire=lambda x:(x[...,0]>=200)&(x[...,0]-x[...,2]>=80)
ring=ndimage.binary_dilation(mB,iterations=20)&~mB
near=ndimage.binary_dilation(mB,iterations=80)
cnt={k:(int((fire(x)&mB).sum()),int((fire(x)&ring).sum())) for k,x in (('without',a),('with',b))}
print(cnt,'differ within 80 px of his outline',int(((d>0)&near).sum()),'over 8',int(((d>8)&near).sum()),'whole frame differ',int((d>0).sum()))
ys,xs=np.nonzero(mB); cx,cy=int(xs.mean()),int(ys.mean()); x0=max(0,min(1920-960,cx-480)); y0=max(0,min(1080-490,cy-245))
crop=(x0,y0,x0+960,y0+490)
L=[f'ARENA PAIR 6 of 7 AGAIN, as the critic asked at 08:09Z. Commit f513d5f6: the last volley\'s jets stand clear of the arrow. Frame 9596 (numbers of join cb4be3a6), draft, CUT AT REAL SIZE, picture px {crop[0]} to {crop[2]} by {crop[1]} to {crop[3]}, centred on him (960 wide to fill the sheet; the 700 by 400 asked lies inside it).',
 'Tree /tmp/c8s-hb = clean copy of wiring draft de41714c with my five arena files set to 26b5c471 (without) and to f513d5f6 (with). Light: the film\'s own on this frame, the same in both states (the room\'s day was not measured on this tree).',
 'How the frame was picked: RECKONED by a test on each state from the film\'s lens and arrowAt, not by counting px on many frames. Before the commit the volley jet at page (740, 302), from 9523, 307 px high, came nearest him on 9596: 75 px at 1920 from him in the picture. With the commit the same jet is 246 px high and its nearest is 105 px on 9572.',
 f'MEASURED on this pair. His outline = the largest pale piece (red over 205, every channel over 150, red less blue under 80) on the WITH picture, holes filled ({int(mB.sum())} px; he is lit warm here, so the wreck helper\'s pure white rule finds 33 px of him). Fire px = red 200 or more and red less blue 80 or more. Fire px inside his outline: without {cnt["without"][0]}, with {cnt["with"][0]}. Within 20 px of it: without {cnt["without"][1]}, with {cnt["with"][1]}. Px differing within 80 px of his outline: {int(((d>0)&near).sum())} ({int(((d>8)&near).sum())} by more than 8 levels). His own px: mean {a[mB].mean(0).round(1).tolist()} without, {b[mB].mean(0).round(1).tolist()} with.',
 'SEEN by me, in plain words: no jet stands by him on either picture; the reckoned jet is not in this lens\'s view. The one difference on him is the jet\'s LIGHT: his body is about 8 levels warmer without the commit. So this pair shows a tint and nothing else. I did not pick by count over many frames (each costs a draw on both states); say if you want every sixth frame of the volley drawn on both to pick by count.']
sheet('/tmp/c8s-arena-pair6again.png',L,A.crop(crop),B.crop(crop),'WITHOUT f513d5f6 (state 26b5c471)','WITH f513d5f6',hh=214)
# 46f44ece
A=Image.open('/tmp/s197-8250-S7.png').convert('RGB'); B=Image.open('/tmp/s197-8250-S8.png').convert('RGB')
d=np.abs(np.asarray(A).astype(int)-np.asarray(B).astype(int)).max(2)
L=['ARENA, COMMIT 46f44ece, "a jet lasts long enough to stand at its full height" (the geyser floor), the pair the critic asked at 08:09Z. Frame 8250 (numbers of join cb4be3a6; the slam\'s jets stand: one is seen at the left edge), draft, whole frame at 928 wide (to keep the sheet under 1.15 megapixels).',
 'Tree /tmp/c8s-hb = clean copy of wiring draft de41714c with my five arena files set to 4fcf599c (without) and to 46f44ece (with). Light: the film\'s own on this frame, the same in both states (the room\'s day was not measured on this tree).',
 f'MEASURED on this pair: {int((d>0).sum())} px differ, largest {int(d.max())} levels.',
 'WHY: the commit is a floor under how long a jet lasts (never shorter than its rise times LAVA.geyser.full). MEASURED by a test on both states: on this cue table all 20 jets of the film are longer than the floor already, and every jet has the same place, start, length and height on every frame in both states. So it shows on no frame today. It bites only when a jet is made shorter than its rise, as the slam draft did (0.287 s without, 0.3278 s with, MEASURED earlier on tree /tmp/lamp). It is a guard, not a look.']
sheet('/tmp/c8s-arena-pair-46f44ece.png',L,A.resize((928,522),Image.LANCZOS),B.resize((928,522),Image.LANCZOS),'WITHOUT 46f44ece (state 4fcf599c)','WITH 46f44ece',hh=144)
