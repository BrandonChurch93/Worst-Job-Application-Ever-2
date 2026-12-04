# a mock of the smoke ribbon, drawn in numpy over a film frame at the home view (film px = page px - off), to judge its look before a real render
import sys, numpy as np
from PIL import Image
def hash2(x,y): return np.modf(np.sin(x*127.1+y*311.7)*43758.5453)[0] % 1.0
def noise(x,y):
    ix,iy=np.floor(x),np.floor(y); fx,fy=x-ix,y-iy
    fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy)
    a=hash2(ix,iy); b=hash2(ix+1,iy); c=hash2(ix,iy+1); d=hash2(ix+1,iy+1)
    return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
def ss(a,b,v):
    t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def draw(img, S, t, on=1.0, off=(290.5,265.7), scale=0.985):
    h,w=img.shape[:2]
    yy,xx=np.mgrid[0:h,0:w].astype(float)
    px=xx/scale+off[0]; py=yy/scale+off[1]          # page px
    ax=px-960; ay=540-py
    foot=np.array([S['foot'][0]-960, 540-S['foot'][1]]); top=np.array([S['top'][0]-960,540-S['top'][1]])
    LONG=np.linalg.norm(top-foot); way=(top-foot)/LONG; side=np.array([way[1],-way[0]])
    us=np.linspace(0,1,241)
    hook=ss(0.55,1.0,us)
    offs=S['curl_wide']*us**S.get('cpow',1.2)*np.sin(6.2832*(us*S['waves']-t/S['period']+S.get('phase',0)))+S['hook']*hook*hook
    mid=foot[None,:]+(top-foot)[None,:]*us[:,None]+side[None,:]*offs[:,None]
    tan=np.gradient(mid,axis=0); tan/=np.linalg.norm(tan,axis=1)[:,None]
    best=np.full((h,w),1e9); U=np.zeros((h,w)); V=np.zeros((h,w))
    for i,u in enumerate(us):
        dx=ax-mid[i,0]; dy=ay-mid[i,1]
        al=dx*tan[i,0]+dy*tan[i,1]; ac=-dx*tan[i,1]+dy*tan[i,0]
        d=np.hypot(dx,dy)
        m=d<best
        best[m]=d[m]; U[m]=u; V[m]=ac[m]
    wide=S['half'][0]+(S['half'][1]-S['half'][0])*U**S.get('wpow',0.8)
    v=V/wide
    ok=(np.abs(v)<=1.3)
    yl=(U*LONG-t*S['drift'])
    # the wisps inside meander: the cross place is pushed about along the way
    vm=v+S['meander']*(2*noise(yl/S['mlen']+3+0*v,0*v+7.5)-1)*U**0.5
    # billows: each side's rim swells and draws in along the way
    rim=1-S['billow']*noise(yl/S['blen']+np.where(v>0,17.0,61.0),0*v+2.5)
    n1=noise(vm*wide/S['grain'],yl*S['stretch']/S['grain']+5)
    n2=noise(vm*wide/S['grain']*2.3+13,yl*S['stretch']/S['grain']*2.3+29)
    n3=noise(vm*wide/S['grain']*5.1+31,yl*S['stretch']/S['grain']*5.1+47)
    n=0.55*n1+0.3*n2+0.15*n3
    tear=S['tear'][0]+(S['tear'][1]-S['tear'][0])*U
    body=ss(tear,tear+S['soft'],n)
    edge=1-ss(rim-S['edge'],rim,np.abs(vm)+0.3*(n2-0.5))
    risen=1.15*np.clip(t/S['grow'],0,1)**S['rise']
    dens=(S['solid']*(1-U)+ (1-S['solid']*(1-U))*body)
    a=S['dense']*(1+(S['thin']-1)*U)*np.clip(dens,0,1)*edge*ss(0,0.05,U)*(1-ss(S['fade'],1.0,U))*(1-ss(risen-0.15,risen,U))*on
    a=np.where(ok,a,0)
    grey=S['grey'][0]+(S['grey'][1]-S['grey'][0])*U
    # composited as the film does: in numbers of light, then turned into picture levels
    lin=(img/255.0)**2.2
    strand=S.get('strand',0.0)*(1-ss(S.get('sfrom',0.2),S.get('sto',0.6),noise(vm*wide/S.get('swide',9.0)+71,yl/S.get('slong',90.0)+11)))
    a=a*(1-strand)
    out=255*(lin*(1-a[...,None])+grey[...,None]*a[...,None])**(1/2.2)
    return out,a
if __name__=='__main__':
    src,dst,t=sys.argv[1],sys.argv[2],float(sys.argv[3])
    S=dict(foot=[1080,580],top=[1252,300],half=[9,46],curl_wide=24,waves=0.85,period=540,hook=34,drift=0.5,grain=44,stretch=0.55,tear=[0.16,0.46],soft=0.24,dense=0.6,thin=0.6,fade=0.62,grey=[0.5,0.42],grow=300,rise=0.6,meander=0.45,mlen=70,billow=0.4,blen=34,edge=0.5,solid=0.5)
    for kv in sys.argv[4:]:
        k,v=kv.split('='); S[k]=eval(v)
    img=np.asarray(Image.open(src).convert('RGB')).astype(float)
    out,a=draw(img,S,t)
    Image.fromarray((a*255).clip(0,255).astype('uint8')).save(dst.replace('.png','a.png'))
    print('alpha max %.2f mean over body %.3f px>0.1: %d'%(a.max(), a[a>0.02].mean() if (a>0.02).any() else 0, (a>0.1).sum()))
    Image.fromarray(out.clip(0,255).astype('uint8')).crop((480,0,960,440)).save(dst)
