import sys, numpy as np
def corners(eye, at, fov=20.0):
    # page coords: x right (balls from MID), y down the page (balls from Y2), z up. world: X=x, Y=-y, Z=z
    E=np.array([eye[0],-eye[1],eye[2]],float); T=np.array([at[0],-at[1],at[2]],float)
    f=T-E; d=np.linalg.norm(f); f/=d
    r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f)
    h=np.tan(np.radians(fov/2)); w=h*16/9
    out=[]
    for sx,sy in [(-1,1),(1,1),(-1,-1),(1,-1)]:
        ray=f+sx*w*r+sy*h*u
        t=-E[2]/ray[2]; p=E+t*ray
        out.append((round((p[0]+10)*96), round((-p[1]-13.25)*96)))
    return d,out
def proj(eye,at,pt,fov=20.0):
    E=np.array([eye[0],-eye[1],eye[2]],float); T=np.array([at[0],-at[1],at[2]],float)
    f=T-E; f/=np.linalg.norm(f); r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f)
    P=np.array([pt[0]/96-10, -(pt[1]/96+13.25), pt[2]/96]) - E
    z=P@f; h=np.tan(np.radians(fov/2)); return (round(480+480*(P@r)/(z*h*16/9)), round(270-270*(P@u)/(z*h)))
if __name__=='__main__':
    v=list(map(float,sys.argv[1:7])); eye=v[:3]; at=v[3:]
    d,c=corners(eye,at); print('near x %.2f'%(3062/96/d), 'corners TL TR BL BR (screen px x 0..1920, y 0..1080 of the last screen):', c)
    for k,p in {'he':(325,452,0),'ring':(293,420,0),'cardTL':(560,255,0),'cardBR':(1376,491,0),'go':(560,523,0)}.items(): print(' ',k,proj(eye,at,p))
