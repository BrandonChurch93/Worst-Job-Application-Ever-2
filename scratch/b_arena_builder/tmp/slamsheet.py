import sys; sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
from sheet76 import font
cells=[(8231,'Sn'),(8236,'Sn'),(8240,'Sn'),(8244,'Sn'),(8248,'Sn'),(8251,'Sf'),(8253,'Sf'),(8256,'Sf'),(8260,'Sf'),(8264,'Sf'),(8272,'Sf'),(8284,'Sn')]
W,H=368,207; HH=163
S=Image.new('RGB',(3*W,HH+4*H),(16,16,18)); d=ImageDraw.Draw(S)
lines=["ARENA, SLAM JETS on the boss helper's round one table (its mail of 05:49Z: SLAM 8217, landing 8229, HIT2 8250). NOT FOR A COMMIT. Room DARK. Draft.",
"Tree /tmp/lamp = join cb4be3a6 + my arena files UNCOMMITTED + the camera helper's way A patches (without its script.ts) + the boss helper's cue patch.",
"MEASURED by a test print on this tree: three jets start at 8230, 8232, 8235 at page (422, 377), each held 0.3278 s with the jet floor (0.287 s without).",
"The lens cuts to the view from above at 8252 (rows slam-ring 8230 to 8252, hit2 from 8252). On the join's own table: jets 8239, 8241, 8244, cut at 8261.",
"Cells marked 'no floor' were drawn before the jet floor (46f44ece) was copied into this tree; cells marked 'floor' after. 8251 was drawn both ways.",
"WHAT I SEE (the arena helper, on these twelve at this size and on 8240, 8253, 8272 at full size):",
"  Low lens: nothing of the jets shows on 8231 and 8236; a low flame at 8240; from 8244 to 8251 it READS, one tall orange jet with spray left of the boss, climbing out of frame.",
"  From above, 8253 to 8284: BELOW THE BAR. The jets are nearly spent at the cut: a scrap of orange in the top right corner at 8253 and 8256,",
"  a curled orange ribbon low right at 8272 and 8284 (a later jet, not the slam). No column, no burst, nothing that says the floor answered the slam. I do not ask for a taking.",
"What it would need: jets that start at the landing AND hold through the cut for about half a second of the view from above, placed for that lens.",
"White in these frames is the boss helper's and the hero's, not mine. The boss, the pillars and the lens are not mine.",
"Each cell: whole frame at 368 wide."]
for i,t in enumerate(lines): d.text((8,3+13*i),t,font=font(11),fill=(240,240,240))
for n,(f,t) in enumerate(cells):
    x,y=(n%3)*W,HH+(n//3)*H
    S.paste(Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB').resize((W,H),Image.LANCZOS),(x,y))
    s=f"{f} {'low lens' if f<8252 else 'from above'}, {'floor' if t=='Sf' else 'no floor'}"
    d.rectangle((x,y,x+len(s)*7+10,y+16),fill=(0,0,0)); d.text((x+4,y+1),s,font=font(11),fill=(255,220,150))
S.save('/tmp/c8s-arena-slam1.png',optimize=True); print(S.size,round(S.size[0]*S.size[1]/1e6,2))
