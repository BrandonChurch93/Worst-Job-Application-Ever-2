import sys, math, numpy as np
def lensof(at,lift,az,el,tall,fov):
    t=np.array([at[0]-960,540-at[1],lift],float); a=math.radians(az); e=math.radians(el); d=tall/2/math.tan(math.radians(fov)/2)
    eye=t+np.array([math.cos(e)*math.cos(a)*d,math.cos(e)*math.sin(a)*d,math.sin(e)*d]); return eye,t,fov
def scr(L,page,z=0):
    eye,t,fov=L; f=t-eye; f/=np.linalg.norm(f); r=np.cross(f,[0,0,1.]); r/=np.linalg.norm(r); u=np.cross(r,f); k=270/math.tan(math.radians(fov)/2)
    q=np.array([page[0]-960,540-page[1],z],float)-eye; dz=q@f
    return (480+k*(q@r)/dz, 270-k*(q@u)/dz, dz, k)
LUMP=((467,660),30,70)
def lump(L):
    x,y,dz,k=scr(L,LUMP[0],LUMP[1])
    if dz<=20: return ('behind',0,0,0)
    rad=k*LUMP[2]/dz
    out = x-rad>960 or x+rad<0 or y-rad>540 or y+rad<0
    return ('out' if out else 'IN',round(x),round(y),round(rad))
if __name__=='__main__':
    rows={'G4':{'hold':(204,455,57),'fr':{11778:((193.3,455,57),(702,457.7)),11815:((299,460,57),(760.9,489.4)),11839:((334.3,462,57),(790,505))}},
          'G8':{'hold':(224.5,462,54),'fr':{11992:((224.5,462,54),(790,505)),12030:((216.3,462,55),(829,544)),12067:((215.9,462,53.8),(829,544))}}}
    for rn,R in rows.items():
        for fov in (40,50):
          for tall in (300,340):
            for el in (6,12,20):
                for az in range(-170,-55,10):
                    ok=True; line=[]
                    for o,(him,boss) in R['fr'].items():
                        L=lensof(R['hold'][:2],R['hold'][2],az,el,tall,fov)
                        hx,hy,hd,_=scr(L,him[:2],him[2]); bx,by,bd,k=scr(L,boss,120); lu=lump(L)
                        bin_=bd>0 and 40<bx<920 and 0<by<540
                        hin=80<hx<880
                        if lu[0]=='IN' or not bin_ or not hin: ok=False
                        line.append(f"{o}: him {hx:.0f},{hy:.0f} boss {bx:.0f},{by:.0f} d{bd:.0f} lump {lu}")
                    if ok: print(rn,'fov',fov,'tall',tall,'el',el,'az',az,' | '.join(line))
