from proj9 import *
def px(q): return None if q is None else (round(960+q[0]*960), round(540-q[1]*540))
PTS=[('tip',room(152,476,28)),('tipfloor',room(152,476,0)),('mid',room(195,495,8)),('tail',room(240,497,8)),('plSW',room(147,410,4)),('plSE',room(223,410,4)),('plNE',room(223,334,4)),('plNW',room(147,334,4)),('bodySW',room(157,400,0)),('bodySE',room(213,400,0)),('bodyNW',room(157,344,0)),('slabB-NE',room(162,565,10))]
def show(name,ax,ay,lift,az,el,tall,fov,drop):
    p=pose(room(ax,ay,lift),az,el,tall,fov,drop); e=p[0]
    print(f"{name}: eye ({e[0]+960:.0f},{540-e[1]:.0f}) h {e[2]:.0f} | "+" ".join(f"{l}{px(proj(p,P))}" for l,P in PTS))
if __name__=='__main__':
    import sys
    show('cal -130 el27 tall 112 (8620)',195,495,18,-130,27,112,38,0.06)
    for (ax,ay,az,el,tall) in ((165,480,-150,30,130),(170,480,-145,30,124),(175,482,-140,30,115),(160,478,-150,34,130),(172,482,-140,34,118),(165,480,-155,30,130)):
        show(f'at ({ax},{ay}) az {az} el {el} tall {tall}',ax,ay,18,az,el,tall,38,0.06)
