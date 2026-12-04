import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
from sheet76 import font
def wrap(dr,t,w):
    out=[];cur=''
    for word in t.split(' '):
        if dr.textlength((cur+' '+word).strip(),font=font(11))>w: out.append(cur); cur=word
        else: cur=(cur+' '+word).strip()
    out.append(cur); return out
def head(S,lines,w):
    d=ImageDraw.Draw(S); W=[x for t in lines for x in wrap(d,t,w)]
    for i,t in enumerate(W): d.text((6,2+13*i),t,font=font(11),fill=(240,240,240))
    return len(W)*13+6
def tag(d,x,y,s):
    d.rectangle((x,y,x+len(s)*7+10,y+16),fill=(0,0,0)); d.text((x+4,y+1),s,font=font(11),fill=(255,220,150))
cells=[(8232,'Si'),(8236,'Si'),(8240,'Si'),(8244,'Si'),(8248,'Si'),(8252,'Sh'),(8254,'Sh'),(8256,'Sh'),(8264,'Sh'),(8272,'Sh'),(8284,'Sh'),(8300,'Sh')]
W,H=366,206; HH=216
S=Image.new('RGB',(3*W,HH+4*H),(16,16,18)); d=ImageDraw.Draw(S)
lines=["ARENA, THE SLAM'S JETS AND THE BURST, AGAIN (sheet critic 07:19Z, points a to e). NOT FOR A COMMIT. Draft. Tree /tmp/lamp = join cb4be3a6 + my arena files UNCOMMITTED + the camera helper's way A patches (without its script.ts) + the boss helper's round one cue patch (SLAM 8217, landing 8229, HIT2 8250). Light: the film's own, room DARK (room day 0.000, MEASURED earlier on 8232 to 10046). Lens: low (row slam-ring) to 8251, from above (row hit2) from 8252.",
"(e) LOW LENS. MEASURED by a test print on this tree: three jets on three seams, at page (667, 370) from 8230, 258 px tall; (499, 677) from 8232, 95 px; (287, 741) from 8234, 129 px; their feet in the picture at 960 near x 142, 550 and 854 (408 and 304 apart). The first stands at 0.37 of its height on 8232. WHY NOTHING SHOWED BEFORE 8240 on the last sheet: READ, the rise was 0.22 s (now 0.08 s), and all three stood at one place far left because the health bar's rule sinks a jet whose line comes within 110 px of the bar's box; the second is now low and slim under the bar and the third stands past the bar's end. Their heads spread less than other jets' (they stood as flat caps near this lens).",
"(a) THE BURST from above: a new piece (src/arena/lava/burst.ts), on seam o.l1 at about page (385, 362), from 8233, whole to 8256, gone by 8275. MEASURED on 8252, 8254, 8256: the hot round 55 px across at 960, pale core 35 by 26; 380 to 390 px at 960 from his edge; not between him and the lens. (b) What it throws lands as splashes that dim to deep red and stay; by test none lands within 80 page px of him, about 116 px at 960 here. KEPT CLEAR of the drawn arrow by my own grid (about page (214, 493)) AND of arrowAt (256, 384): the Builder ruled at 08:21Z that the drawn arrow is the truth. (c) Its lamp: MEASURED at 8254 on an earlier build of the burst with the same lamp, on against off: the pillar's near face lighter by a mean of 24.7 levels near its foot, 57,499 px over 8 levels. (d) No ribbon on 8272 to 8300.",
"WHAT I SEE, plainly. Low lens: three thin jets at three places from 8236; the first is small and half behind the left pillar on 8232, so it does not carry the eye yet; the middle one is small. From above: a starburst with streaks of unlike length; the core is still more an orange star than a boiling round; the boss helper's tilted slabs cover part of it; the splashes left on 8284 and 8300 read as flat red-brown patches. Still below the bar by my view. White here is the hero's and the boss's. Cells: whole frame at 366 wide."]
hh=head(S,lines,3*W-12); assert hh<=HH,hh
for n,(f,t) in enumerate(cells):
    x,y=(n%3)*W,HH+(n//3)*H
    S.paste(Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB').resize((W,H),Image.LANCZOS),(x,y))
    tag(d,x,y,f"{f} {'low lens' if f<8252 else 'from above'}")
S.save('/tmp/c8s-arena-slam2.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,3),hh)
HH=70; S=Image.new('RGB',(960,HH+3*370),(16,16,18)); d=ImageDraw.Draw(S)
lines=["ARENA, THE SLAM, CUTS AT REAL SIZE (1 px = 1 px of the 1920 draft frame). Same tree /tmp/lamp and light (room dark) as sheet c8s-arena-slam2. NOT FOR A COMMIT. Top: 8254 from above, picture px 960 to 1920 by 330 to 700: the burst. Middle: 8264 from above, the same cut: its splashes. Bottom: 8244 low lens, left px 0 to 480 by 0 to 370 (the first jet, by the left pillar), right px 1440 to 1920 by 300 to 670 (the third jet)."]
hh=head(S,lines,948); assert hh<=HH,hh
a=Image.open('/tmp/s197-8254-Sh.png').convert('RGB'); S.paste(a.crop((960,330,1920,700)),(0,HH)); tag(d,0,HH,'8254 from above')
a=Image.open('/tmp/s197-8264-Sh.png').convert('RGB'); S.paste(a.crop((960,330,1920,700)),(0,HH+370)); tag(d,0,HH+370,'8264 from above')
a=Image.open('/tmp/s197-8244-Si.png').convert('RGB'); S.paste(a.crop((0,0,480,370)),(0,HH+740)); S.paste(a.crop((1440,300,1920,670)),(480,HH+740)); tag(d,0,HH+740,'8244 low lens, first jet'); tag(d,480,HH+740,'8244 low lens, third jet')
S.save('/tmp/c8s-arena-slam2cuts.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,3),hh)
