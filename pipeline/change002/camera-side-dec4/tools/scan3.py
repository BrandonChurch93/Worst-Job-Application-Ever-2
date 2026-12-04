import sys; sys.argv=['x']
exec(open('/tmp/k1/scan.py').read().split("if __name__")[0])
import numpy as np
rows={'G4':(380,{11778:((193.3,455,57),(702,457.7)),11815:((299,460,57),(760.9,489.4)),11839:((334.3,462,57),(790,505))}),
      'G8':(440,{11992:((224.5,462,54),(790,505)),12030:((216.3,462,55),(829,544)),12067:((215.9,462,53.8),(829,544))})}
yy,xx=np.mgrid[0:540,0:960]
for rn,(tall,fr) in rows.items():
  for fov in (40,):
    for el in (30,40,48,55):
      for az in (-110,-100,-90):
        line=[]
        for o,(him,boss) in fr.items():
            mid=((him[0]+boss[0])/2,(him[1]+boss[1])/2)
            L=lensof(mid,60,az,el,tall,fov)
            hx,hy,hd,k=scr(L,him[:2],him[2]); bx,by,bd,_=scr(L,boss,120); x,y,dz,k2=scr(L,LUMP[0],LUMP[1]); r=k2*LUMP[2]/dz
            area=((xx-x)**2+(yy-y)**2<r*r).sum()
            line.append(f"{o}: him {hx:.0f},{hy:.0f} boss {bx:.0f},{by:.0f} lumpTop {y-r:.0f} px {area}")
        print(rn,'el',el,'az',az,' | '.join(line))
