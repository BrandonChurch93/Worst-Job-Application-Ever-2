import math,sys
def cam(at,az,el,lift,tall,fov):
    T=(at[0]-960,540-at[1],lift); a=math.radians(az); e=math.radians(el)
    d=tall/(2*math.tan(math.radians(fov)/2))
    E=(T[0]+d*math.cos(e)*math.cos(a),T[1]+d*math.cos(e)*math.sin(a),T[2]+d*math.sin(e))
    f=[T[i]-E[i] for i in range(3)]; n=math.sqrt(sum(v*v for v in f)); f=[v/n for v in f]
    r=[f[1],-f[0],0]; n=math.hypot(r[0],r[1]); r=[v/n for v in r]
    u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]]
    F=270/math.tan(math.radians(fov)/2)
    def P(p):
        q=[p[i]-E[i] for i in range(3)]; z=sum(q[i]*f[i] for i in range(3))
        if z<=1: return None
        return (480+F*sum(q[i]*r[i] for i in range(3))/z, 270-F*sum(q[i]*u[i] for i in range(3))/z, z)
    return E,P
M=(830,57); HX=(742,971); HY=(-6,124); P7=((814,870),(-200,-144),(0,210)); HE=(-445,-110)
def box(P,xs,ys,zs):
    pts=[P((x,y,z)) for x in xs for y in ys for z in zs]
    if any(p is None for p in pts): return None
    return (min(p[0] for p in pts),max(p[0] for p in pts),min(p[1] for p in pts),max(p[1] for p in pts))
def show(name,g):
    E,P=cam(*g)
    f=lambda b: 'behind' if b is None else 'x %.0f..%.0f y %.0f..%.0f'%b
    print(name,'at [%d, %d], az %s, el %s, lift %s, tall %s, fov %s'%(g[0][0],g[0][1],g[1],g[2],g[3],g[4],g[5]),'| eye %.0f,%.0f,%.0f'%E)
    hang=box(P,HX,HY,(181,502)); rest=box(P,HX,HY,(0,321)); p7=box(P,*P7)
    print('   hang',f(hang),'| rest',f(rest),'| pillar7',f(p7))
    ch=P((M[0],M[1],244)); cr=P((M[0],M[1],64)); th=P((M[0],M[1],502)); tr=P((M[0],M[1],321))
    print('   cap hang y %.0f rest %.0f,%.0f fall %.0f px | top hang y %.0f rest y %.0f'%(ch[1],cr[0],cr[1],cr[1]-ch[1],th[1],tr[1]))
    he=box(P,(HE[0]-20,HE[0]+20),(HE[1]-20,HE[1]+20),(150,275)); print('   he',f(he), '' if he is None else 'high %.0f'%(he[3]-he[2]))
    dn=math.degrees(math.atan2(E[2]-64, math.hypot(E[0]-M[0],E[1]-M[1]))); print('   lens above cap at rest by %.1f deg; eye height %.0f; px per unit at machine %.2f'%(dn,E[2],(270/math.tan(math.radians(g[5])/2))/cr[2]))
    line=math.degrees(math.atan2(M[1]-HE[1],M[0]-HE[0])); look=math.degrees(math.atan2(E[1]-HE[1],E[0]-HE[0])); off=abs(look-line)%180; off=min(off,180-off); print('   off his line %.0f deg'%off)
for s in sys.argv[1:]:
    n,v=s.split('=');v=[float(x) for x in v.split(',')]; show(n,((v[0],v[1]),v[2],v[3],v[4],v[5],v[6]))
