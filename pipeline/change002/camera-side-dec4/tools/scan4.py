import sys; sys.argv=['x']
exec(open('/tmp/k1/scan.py').read().split("if __name__")[0])
rows={'G4':{11778:((193.3,455,57),(702,457.7)),11815:((299,460,57),(760.9,489.4)),11839:((334.3,462,57),(790,505))},
      'G8':{11992:((224.5,462,54),(790,505)),12030:((216.3,462,55),(829,544)),12067:((215.9,462,53.8),(829,544))}}
def run(rn,el,tall,drop,fov=40,az=-90):
    line=[]
    for o,(him,boss) in rows[rn].items():
        mid=((him[0]+boss[0])/2,(him[1]+boss[1])/2)
        L=lensof(mid,0,az,el,tall,fov); s=drop*540
        hx,hy,hd,k=scr(L,him[:2],him[2]); bx,by,bd,_=scr(L,boss,60); x,y,dz,k2=scr(L,LUMP[0],LUMP[1]); r=k2*LUMP[2]/dz
        line.append(f"{o}: him {hx:.0f},{hy+s:.0f} tall {k*113/hd*math.cos(math.radians(el)):.0f} boss {bx:.0f},{by+s:.0f} lumpTop {y-r+s:.0f}")
    print(rn,'el',el,'tall',tall,'drop',drop,' | '.join(line))
run('G4',42,360,0.28); run('G8',52,440,0.31)
for el in (40,45,50):
  for d in (0.25,0.3,0.35):
    run('G4',el,520,d); run('G8',el,580,d)
