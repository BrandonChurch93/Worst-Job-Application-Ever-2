import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
from sheet76 import font
def ld(f,t): return Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+10,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(11),fill=(255,220,150))
F={11437:dict(own=10871,place='(1518, 400), 113 px up, 9 px from a channel',crop=(1250,306,1920,604),see='What I see: no pool and no patch on the floor. The pale glint on the sole of his shoe is fainter; a hairline of light sits on the lower edge of his glove.'),
   11923:dict(own=11357,place='(601, 442), 205 px up, 5 px from a channel',crop=(350,266,1020,564),see='What I see: nothing changes to the eye. He is small and far back in this lens, in the air at the boss.'),
   12752:dict(own=12186,place='(565, 742), 44 px up, 81 px from a channel',crop=(470,596,1140,894),see='What I see: the floor under and left of him is a little darker (the lamp no longer lies on it); the right flank of his body is a little lighter, lit from the channel.')}
for n,(f,o) in enumerate(F.items()):
    a=np.asarray(ld(f,'Fb')).astype(int); b=np.asarray(ld(f,'Ff')).astype(int); d=np.abs(a-b).max(2)
    la=a.sum(2)/3; lb=b.sum(2)/3; drop=la-lb
    def big(m):
        L,k=ndimage.label(m)
        if not k: return 'none'
        sz=ndimage.sum(m,L,range(1,k+1)); i=int(np.argmax(sz))+1
        return f'{k} pieces, the largest {int(sz.max())} px, its brightest level {int(la[L==i].max())} before and {int(lb[L==i].max())} after'
    W=670; HH=160
    S=Image.new('RGB',(2*W,HH+377+22+298),(16,16,18)); dr=ImageDraw.Draw(S)
    lines=[f'ARENA, LAMP, fight pair {n+1} of 3: frame {f} as this tree plays it = {o["own"]} in the fight helper\'s own count (its mail of 06:17Z). Round two, room DARK.',
     'This tree plays 566 frames before the fight that the fight\'s own count does not have (the rest after the tick and the longer power-up).',
     'Tree /tmp/fgt = wiring draft base de41714c (join cb4be3a6 + the fight helper\'s plan) + my arena files UNCOMMITTED + the three film-only lengths ON. Draft, 1920x1080.',
     'LEFT: BEFORE, LAVA.bounce.z 9 (the lamp over the floor).   RIGHT: AFTER, z -22 (deep in the channel, taken at draft 06:22Z; local commit 2740e7da).',
     'Power 0.21 on both. One number differs between the two.',
     f'MEASURED by a test print on this tree: the arrow at page {o["place"]}.',
     f'MEASURED on the two pictures: {int((d>8).sum())} px differ by over 8 levels, {int((d>40).sum())} by over 40.',
     f'Darker by over 20: {big(drop>20)}.',
     f'Lighter by over 20: {big(drop<-20)}.',
     o['see'],
     'Top: whole frame at 670. Bottom: REAL SIZE cut round him, '+str(o['crop'])+'. ',
     'All else in the frame (river, banks, jets, smoke) is my uncommitted work or others\' and is the same on both.']
    for i,t in enumerate(lines): dr.text((8,3+13*i),t,font=font(11),fill=(240,240,240))
    for j,t in enumerate(('Fb','Ff')):
        im=ld(f,t); S.paste(im.resize((W,377),Image.LANCZOS),(j*W,HH)); S.paste(im.crop(o['crop']),(j*W,HH+377+22))
        lab(dr,j*W,HH,('BEFORE z 9' if j==0 else 'AFTER z -22')+f'  {f} whole'); lab(dr,j*W,HH+377+3,('BEFORE z 9' if j==0 else 'AFTER z -22')+'  real size')
    name=f'/tmp/c8s-arena-fightlamp{n+1}.png'; S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
    for t in lines[4:7]: print('  ',t)
