import sys
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from sheet76 import font
P=[('912aa2c4','the river has its own light (hot veins, lit lips of the banks)',8500,'S0','S1',None,'STATED in the commit: "Sheets 52a and 52b, taken as a step"'),
   ('52bf27b0','the wisps over the last burn thin out as the day returns',10166,'S1','S2',(800,80,1760,620),'STATED in the commit: "Sheets 55a to 55d, taken as a step" (below the bar)'),
   ('747bf9df','the banks of the river are broken, not ruled lines',8500,'S2','S3',(960,520,1920,1060),'STATED in the commit: "Sheet 56, taken as a step" (below the bar)'),
   ('5f57c23e','the river\'s warmth climbs a faceted stone',8300,'S3','S4',(960,310,1920,850),'STATED in the commit: "Sheet 57, taken as a step" (below the bar)'),
   ('26b5c471','rafts of dark crust ride the river',9135,'S4','S5',None,'STATED in the commit: "taken as a step ... on sheet 60; local only, below the bar, not for push"'),
   ('f513d5f6','the last volley\'s jets stand clear of the arrow',9560,'S5','S6',None,'the commit names no ruling'),
   ('4fcf599c','a measure only (a test and its helper); no picture is meant to change',9560,'S6','S7',None,'the commit names no ruling')]
HH=114
def wrap(dr,t,w=946):
    out=[];cur=''
    for word in t.split(' '):
        if dr.textlength((cur+' '+word).strip(),font=font(11))>w: out.append(cur); cur=word
        else: cur=(cur+' '+word).strip()
    out.append(cur); return out
for n,(c,what,f,a,b,crop,stated) in enumerate(P):
    A=Image.open(f'/tmp/s197-{f}-{a}.png').convert('RGB'); B=Image.open(f'/tmp/s197-{f}-{b}.png').convert('RGB')
    d=np.abs(np.asarray(A).astype(int)-np.asarray(B).astype(int)).max(2)
    ys,xs=np.nonzero(d>8); box=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else None
    if crop: A=A.crop(crop); B=B.crop(crop); how=f'CUT AT REAL SIZE, picture px {crop[0]} to {crop[2]} by {crop[1]} to {crop[3]} of 1920 by 1080 (the change is small; whole at 960 it does not show)'
    else: A=A.resize((960,540),Image.LANCZOS); B=B.resize((960,540),Image.LANCZOS); how='whole frame at 960'
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); dr=ImageDraw.Draw(S)
    L=[f'ARENA PAIR {n+1} of 7. Commit {c}: {what}. Frame {f} (numbers of join cb4be3a6), draft, {how}.',
       'Tree /tmp/c8s-hb = clean copy of wiring draft de41714c with my five arena files set to each commit in turn. Light: the film\'s own, '+('day whole (room day 1.000)' if f>10100 else 'storm dusk (room day 0.000)')+'.',
       f'MEASURED on this pair: {int((d>0).sum())} px differ, {int((d>8).sum())} px by more than 8 levels, largest {int(d.max())} levels'+(f'; those over 8 lie in picture px {box[0]} to {box[2]} by {box[1]} to {box[3]}.' if box else '.'),
       f'{stated}. Builder 07:30Z: these seven go into the wiring tip only when the critic has ruled each.']
    W=[w for t in L for w in wrap(dr,t)]
    assert len(W)<=8, len(W)
    for i,t in enumerate(W): dr.text((6,2+14*i),t,font=font(11),fill=(240,240,240))
    S.paste(A,(0,HH)); S.paste(B,(0,HH+540))
    for y,t in ((HH,f'WITHOUT {c} (the commit before it)'),(HH+540,f'WITH {c}')):
        dr.rectangle((0,y,len(t)*7+12,y+18),fill=(0,0,0)); dr.text((4,y+2),t,font=font(11),fill=(255,220,150))
    name=f'/tmp/c8s-arena-pair{n+1}of7.png'; S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,3), len(W))
