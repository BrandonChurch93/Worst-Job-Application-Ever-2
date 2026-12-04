import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil as c, coil3 as c3
PA=[np.radians(22.5+45*k) for k in range(8)]
PIER=[(5.2+1.58*np.cos(a),5.43+1.58*np.sin(a)) for a in PA]
BOX=(4.25,6.75,2.3,3.8,-0.5)
SIGN=(4.3,6.7,2.4,3.7,-2.4)
def seg_clear(e,h,p,zlo=-0.9,zhi=2.3):
    # least distance in plan between the sight line eye->hero and a pier axis, where the line's height is within the pier
    d=h[:2]-e[:2]; L=d@d; t=np.clip(((np.array(p)-e[:2])@d)/L,0,1); q=e[:2]+d*t; z=e[2]+(h[2]-e[2])*t
    return np.linalg.norm(q-np.array(p)) if zlo<=z<=zhi else 9
def study(p0,p1,frames=range(6598,6639,2),say=True):
    rows=[]
    for f in frames:
        j=f-6555; k=c.smooth(j/84); e,a=c3.pose(p0,p1,k); hb=c3.hero(6555+j/2)
        ew,aw=c.world(e),c.world(a)
        x,y,s,_=c.proj(ew,aw,hb); x/=2; y/=2; s/=2
        hp=np.array([(hb[0])/96,0,0])  # unused
        # hero in page balls: invert world(): world(p)=[p0*96, -(Y2+p1)*96+540, p2*96]
        h=np.array([hb[0]/96, -(hb[1]-540)/96-c.Y2, hb[2]/96])
        cl=min(seg_clear(e,h,p) for p in PIER)
        # the police roof: sample, project, keep those in frame and before the lens
        pts=[]
        for gx in np.linspace(SIGN[0],SIGN[1],13):
            for gy in np.linspace(SIGN[2],SIGN[3],7):
                X,Y,S,fw=c.proj(ew,aw,c.world([gx,gy,SIGN[4]]))
                if (c.world([gx,gy,SIGN[4]])-ew)@fw>0 and 0<=X<=1920 and 0<=Y<=1080: pts.append((X/2,Y/2))
        roof='-' if not pts else '%d/91 y %d..%d x %d..%d'%(len(pts),min(p[1] for p in pts),max(p[1] for p in pts),min(p[0] for p in pts),max(p[0] for p in pts))
        # the police west wall: sample its face
        wl=0
        for gy in np.linspace(BOX[2],BOX[3],7):
            for gz in np.linspace(-2.5,BOX[4],7):
                X,Y,S,fw=c.proj(ew,aw,c.world([BOX[0],gy,gz]))
                if (c.world([BOX[0],gy,gz])-ew)@fw>0 and 0<=X<=1920 and 0<=Y<=1080: wl+=1
        rows.append((f,x,y,s,cl,roof,wl,h))
        if say: print('%d he %3d,%3d ball %3d pier %.2f hz %.2f az %3d r %.2f | sign %s | wall pts %d'%(f,x,y,s,cl,h[2],(np.degrees(np.arctan2(h[0]-5.2,-(h[1]-5.43)))%360),np.hypot(h[0]-5.2,h[1]-5.43),roof,wl))
    return rows
if __name__=='__main__':
    v=list(map(float,sys.argv[1:13])); print('from',c3.ends(v[:6]),'to',c3.ends(v[6:])); study(v[:6],v[6:])
