import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h, lipref
from PIL import Image, ImageDraw
import numpy as np
K='/home/user/workspace/scratch/keep/e9/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60); RED=(255,70,70)
head=[('AX-2. THE BLOWS, THE WEST ARM OF 2832 AND 2835, THE SWEAT, fifth make, DRAFT tier (2 samples a frame). Drawn 5:51 to 6:02 PM MT, December 2, FROM THE TRIAL TREE (c73385a2 over join cb4be3a6, uncommitted, the switches on, with the acting helper\'s arms-elbow md5 446ac06d lying in it); the last commit is 731c9613 (switches off) and holds none of this. Film only, behind the switch; 0 frames added; no lens key on 2800 to 2902 changed.',WH),
      ('WORST OPEN FAULT ON THIS SHEET: after blow 2 the top of his face comes back up 15 px (2833 to 2834) and 10 px (2835 to 2836) as he swings from west to east: a rise inside the limit of one third, but a rise. Second: the flung west hand of 2832 to 2836 is open with its fingers spread to the lens (a flat black shape; palm or back cannot be told). Third: a brown sheen on the west arm outside the flare (2848), which is the grain and waits for the acting helper\'s grain-2. Blow 1 cannot be measured on screen: the lens is knocked on its frames.',OR),
      ('MEASURED, top of his white face over the top edge of the cover, px at 1920 (red rulers, 100 px apart): BLOW 2: 2829 397, 2830 388, 2832 353, 2833 324, 2834 339, 2835 326, 2836 336, 2838 327, 2848 315, 2864 300. It takes 73 and keeps 58 or more (79 in 100). BLOW 3: 2866 295, 2867 250, 2868 204, 2870 185, 2874 159, 2884 151, 2894 133. It takes 110 by 2870 and 136 by 2874, no rise. Blow 3 takes more than blow 2. STATED from the code: the blows add 8, 15 and 17 page px.',WH),
      ('SWEAT: drops flung from his head from 2808 on, one every two frames and a burst at each blow, each 14 frames in the air, none on a word, none lands on the page; the grey beads on his face are off. WEST ARM: an elbow off the line of the arm on 2831 to 2837 and a half open hand, in place of the club and the bar. Also new: the orange glint in the cut of the first D (2848 to 2860 of the pass) is gone.',WH)]
hl=h.headlines(head,W,10); y=len(hl)*13+8
def rcell(f,guess,x0=560,x1=1110,up=440,w=200):
    im=Image.open(K%f).convert('RGB'); a=np.asarray(im)
    r=lipref.lip(a,guess); assert r,f
    c=Image.new('RGB',(x1-x0,up),(0,0,0)); top=r-up
    c.paste(im.crop((x0,max(0,top),x1,r)),(0,max(0,-top)))
    hh=int(up*w/(x1-x0)); c=c.resize((w,hh),Image.LANCZOS); d=ImageDraw.Draw(c); sc=w/(x1-x0)
    for k in range(100,up,100):
        yy=int((up-k)*sc); d.line((0,yy,w,yy),fill=RED); d.text((w-22,yy+1),str(k),font=h.F(8),fill=RED)
    return c,r
tw,th=200,112
H=y+(th+16)+2*(160+16)+(170+28)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
caps1=['before','the lens is knocked','','','hands come','','braced']
for i,f in enumerate([2796,2798,2800,2801,2802,2803,2806]):
    im=Image.open(K%f).convert('RGB').resize((tw,th),Image.LANCZOS); o.paste(im,(i*tw,y)); h.tag(d,i*tw,y,'BLOW 1  %d whole'%f)
    d.text((i*tw+4,y+th+2),caps1[i],font=h.F(9),fill=h.CAP)
y+=th+16
g=524
caps={2829:'397',2830:'388',2832:'353',2833:'324',2835:'326',2838:'327',2848:'315',2864:'300',2866:'295',2867:'250',2868:'204',2870:'185',2874:'159',2884:'151'}
for row,name in (([2829,2830,2832,2833,2835,2838,2848],'BLOW 2'),([2864,2866,2867,2868,2870,2874,2884],'BLOW 3')):
    for i,f in enumerate(row):
        c,g=rcell(f,g if f!=2864 else 395); o.paste(c,(i*200,y)); h.tag(d,i*200,y,'%s  %d'%(name,f))
        d.text((i*200+4,y+162-1),'face top %s px over the cover edge'%caps[f],font=h.F(9),fill=h.CAP)
    y+=160+16
cw,ch=350,170
def put(f,box,x,lab,cap):
    im=Image.open(K%f).convert('RGB').crop(box); assert im.size==(cw,ch),im.size
    o.paste(im,(x,y)); h.tag(d,x,y,lab)
    ls=h.wrap(cap,cw,9); assert len(ls)<=2,ls
    for j,l in enumerate(ls): d.text((x+4,y+ch+2+j*12),l,font=h.F(9),fill=h.CAP)
put(2832,(540,150,890,320),0,'2832 west arm, 1 px for 1 px','Was a black club. Now an elbow and a hand one can read.')
put(2835,(540,130,890,300),cw,'2835 west arm, 1 px for 1 px','Was a straight bar. Now bent; the open hand is the second fault.')
put(2884,(600,80,950,250),2*cw,'2884 sweat, 1 px for 1 px','Drops off his head, white with a dark thin edge.')
put(2848,(560,230,910,400),3*cw,'2848 west arm, 1 px for 1 px','The brown sheen on the black arm (third fault).')
assert W*H<=1150000,(W,H)
o.save('AU/sheetAX-2.png',optimize=True); print(W,H,round(W*H/1e6,3))
