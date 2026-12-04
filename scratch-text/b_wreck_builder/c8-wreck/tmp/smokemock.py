# A flat mock of the smoke column's fragment, from above, laid over a drawn frame, to try its shape before a render. Not the film: the render decides.
import sys, json, numpy as np
from PIL import Image
def fr(x): return x-np.floor(x)
def sHash(px,py): return fr(np.sin(px*127.1+py*311.7)*43758.5453)
def sNoise(px,py):
    ix,iy=np.floor(px),np.floor(py); fx,fy=px-ix,py-iy; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy)
    return (sHash(ix,iy)*(1-fx)+sHash(ix+1,iy)*fx)*(1-fy)+(sHash(ix,iy+1)*(1-fx)+sHash(ix+1,iy+1)*fx)*fy
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def alpha(S,X,Y,t,on):
    fx,fy=S['foot']; tx,ty=S['top']; LONG=fy-ty
    u=(fy-Y)/LONG
    uc=np.clip(u,0,1)
    off=S['curl']['wide']*np.sin(np.pi*uc)**S['curl']['env']*np.sin(6.2832*(u*S['curl']['waves']-t/S['curl']['period']))
    wide=S['half'][0]+(S['half'][1]-S['half'][0])*uc**0.8
    v=(X-(fx+off))/wide
    yl=u*LONG-t*S['drift']
    head=ss(0.55,1.0,u)
    vm=v+S['meander'][0]*(2*sNoise(yl/S['meander'][1]+3.0,7.5+0*yl)-1)*np.sqrt(uc)-S['roll']*head*head
    rim=0.8-S['billow'][0]*sNoise(yl/S['billow'][1]+np.where(v>0,17.0,61.0),2.5+0*yl)
    qx,qy=vm*wide/S['grain'],yl*S['stretch']/S['grain']
    n2=sNoise(qx*2.3+13,qy*2.3+29)
    n=0.55*sNoise(qx,qy+5)+0.3*n2+0.15*sNoise(qx*5.1+31,qy*5.1+47)
    tear=S['tear'][0]+(S['tear'][1]-S['tear'][0])*u
    body=ss(tear,tear+S['soft'],n)
    edge=1-ss(rim-S['edge'],rim,np.abs(vm)+ss(0,0.35,u)*((S['ragged'][0] if isinstance(S.get('ragged'),list) else S.get('ragged',0.2))*(n2-0.5)+(S['ragged'][1] if isinstance(S.get('ragged'),list) else S.get('ragged2',0))*(sNoise(qx*0.7+5,qy*0.7+91)-0.5)))
    risen=1.15*np.clip(t/S['grow'],0,1)**S['rise']
    whole=S['solid']*(1-u)
    strand=1-S['strand']['deep']*(1-ss(0.2,0.6,sNoise(vm*wide/S['strand']['wide']+71,yl/S['strand']['long']+11)))
    a=S['dense']*(whole+(1-whole)*body)*strand*edge*ss(0,0.05,u)*(1-ss(S['fade']-0.12*vm*vm,1-0.12*vm*vm,u))*(1-ss(risen-0.15,risen,u))*on
    a=np.where((u<0)|(u>1)|(np.abs(v)>1.3),0,a)
    return np.clip(a,0,1),u,n
def lay(S,img,frame,gone=10046,heat_floor=0.2,fall=150,scale=0.985,ox=659.5,oy=378.5):
    a=np.asarray(img.convert('RGB')).astype(float)
    h,w=a.shape[:2]
    FX,FY=np.meshgrid(np.arange(w)+0.5,np.arange(h)+0.5)
    X=(FX-ox)/scale+960; Y=(FY-oy)/scale+650
    heat=heat_floor+(1-heat_floor)*np.exp(-(frame-gone)/fall)
    on=S['cold']+(1-S['cold'])*(1-heat)
    al,u,n=alpha(S,X,Y,frame-gone,on)
    g=(S['grey'][0]+(S['grey'][1]-S['grey'][0])*np.clip(u,0,1))*(1+S.get('shade',0)*(2*n-1))
    lvl=255*np.where(g<=0.0031308,12.92*g,1.055*g**(1/2.4)-0.055)
    out=a*(1-al[...,None])+lvl[...,None]*al[...,None]
    return Image.fromarray(out.clip(0,255).astype(np.uint8)),al
