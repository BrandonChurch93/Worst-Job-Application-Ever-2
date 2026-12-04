from proj9 import pose, proj, room
import math
PTS=[('him',room(248.6,620,3)),('himW',room(218,620,3)),('himE',room(279,620,3)),('toss8246',room(252,503,89)),('land8250',room(195,495,3)),('boss0',room(960,548,0)),('bossTop',room(960,548,330)),('nose190',room(770,556,0)),('craterA',room(773,460,0)),('craterB',room(892,353,0)),('p0base',room(185,410,0)),('p0top',room(185,410,400)),('p2base',room(157,674,0)),('p2top',room(157,674,400)),('p1',room(577,390,0))]
def show(name,x,y,lift,az,el,tall,fov,drop=0):
    p=pose(room(x,y,lift),az,el,tall,fov,drop); e=p[0]
    out=[]
    for lab,P in PTS:
        q=proj(p,P); out.append(f"{lab} "+("behind" if q is None else f"({(q[0]+1)*960:.0f},{(1-q[1])*540:.0f})"))
    print(f"{name}: eye page ({e[0]+960:.0f},{540-e[1]:.0f}) h {e[2]:.0f}\n   "+"; ".join(out))
show('S1 az -174 el 3 tall 690 fov 55',700,570,60,-174,3,690,55)
show('S2 az -172 el 4 tall 560 fov 50',640,585,70,-172,4,560,50)
show('S3 az 178 el 5 tall 600 fov 60',640,600,80,178,5,600,60)
show('S4 az -168 el 6 tall 520 fov 46',600,590,70,-168,6,520,46)
show('S5 az -160 el 5 tall 600 fov 55',650,560,70,-160,5,600,55)
print('----')
def fromeye(name,ex,ey,eh,bear,up,fov,D=600):
    # bear: degrees north of east the lens looks; up: degrees it looks up
    b=math.radians(bear); u=math.radians(up)
    ax=ex+D*math.cos(u)*math.cos(b); ay=ey-D*math.cos(u)*math.sin(b); ah=eh+D*math.sin(u)
    az=math.degrees(math.atan2(-(D*math.cos(u)*math.sin(b)), -(D*math.cos(u)*math.cos(b)))); tall=2*D*math.tan(math.radians(fov/2))
    print(f"{{ on: 'arrow', at: [{ax:.0f}, {ay:.0f}], lift: {ah:.0f}, az: {az:.1f}, el: {-up}, tall: {tall:.0f}, fov: {fov}, drop: 0 }}")
    show(name,ax,ay,ah,az,-up,tall,fov)
fromeye('E1',-40,600,30,8,5.5,35)
fromeye('E2',-40,640,26,10,6,38)
fromeye('E3',20,610,24,9,7,42)
fromeye('E4',-120,590,34,7,5,30)
print('====')
fromeye('C1',-40,600,30,10,5.5,30)
fromeye('C2',-120,595,34,9,5,27)
fromeye('C3',10,605,26,11,6,34)
print('++++')
fromeye('C4',30,590,26,10,6,31)
