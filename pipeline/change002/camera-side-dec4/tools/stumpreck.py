import sys; sys.path.insert(0,'/tmp/k1')
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from proj9 import pose, proj, room
def sc(q): return None if q is None else (round((q[0]+1)*480),round((1-q[1])*270))
P1=[('SEbase',room(605,380,0)),('SE120',room(605,380,125)),('h54',room(614,592,165)),('h61',room(598,594,187)),('h75',room(590,603,223)),('h90',room(690,682,205)),('boss',room(960,548,150)),('p1SW',room(549,380,0))]
def show(name,at,lift,az,el,tall,fov):
    p=pose(room(at[0],at[1],lift),az,el,tall,fov,0); s={l:sc(proj(p,P)) for l,P in P1}
    d54=s['h54'][0]-s['SEbase'][0]; d75=(s['h75'][0]-s['SE120'][0], s['SE120'][1]-s['h75'][1])
    print(f"{name:46s} stump base {s['SEbase']} top {s['SE120']} sw {s['p1SW']} | h54 {s['h54']} dx {d54} (now 152) | h75 {s['h75']} dx,dy {d75} (now 125,111) | h90 {s['h90']} boss {s['boss']}")
show('now -135 el12 310 at720,590 l185',(720,590),185,-135,12,310,46)
for az in (-140,-145,-150): show(f'az {az}',(720,590),185,az,12,310,46)
for ax in (690,660,630): show(f'at {ax},590',(ax,590),185,-135,12,310,46)
for ay in (620,650): show(f'at 720,{ay}',(720,ay),185,-135,12,310,46)
for el in (6,0): show(f'el {el}',(720,590),185,-135,el,310,46)
show('az -142 at 700,600',(700,600),185,-142,12,310,46)
show('az -145 at 740,590',(740,590),185,-145,12,310,46)
show('az -148 at 760,590',(760,590),185,-148,12,310,46)
show('az -150 at 780,585',(780,585),185,-150,12,310,46)
show('az -150 at 780,585 tall 330',(780,585),185,-150,12,330,46)
