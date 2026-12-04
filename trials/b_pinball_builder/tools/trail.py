import math,sys
from PIL import Image
TURN=math.pi*2
ARCS,SWAY=3,0.9
P=dict(head=0.82,fall=1.6,ends=(0.3,1.0),threads=3,gaps=(11,23),cut=0.75,soft=0.25)
def clamp(x): return max(0,min(1,x))
def trail(way,a,P=P):
    turns=(ARCS*way+SWAY*math.sin(way)+math.pi/2)/TURN
    n=math.floor(turns); u=turns-n; n%=ARCS
    mid=1-abs(2*a-1)
    reach=P['ends'][0]+(P['ends'][1]-P['ends'][0])*(0.5*mid+0.5*(0.5+0.5*math.sin(P['threads']*a*TURN+n*2.4)))
    frm=P['head']*(1-reach)
    body=((1-u)/(1-P['head']))**2 if u>=P['head'] else clamp((u-frm)/(P['head']-frm))**P['fall']
    grain=0.5+0.25*math.sin(P['gaps'][0]*way+a*9+n*1.7)+0.25*math.sin(P['gaps'][1]*way-a*14+n*4.1)
    return body*clamp((grain-(1-body)*P['cut'])/P['soft'])
def draw(P,S=420,r0=0.59,r1=0.84,rim=0.68):
    im=Image.new('RGB',(S,S),(40,44,50)); px=im.load()
    sc=S/2/0.95
    for y in range(S):
        for x in range(S):
            dx=(x-S/2)/sc; dy=(S/2-y)/sc; r=math.hypot(dx,dy)
            if r<r0 or r>r1: continue
            way=math.atan2(dy,dx)%TURN
            if r<rim: a=0.5*(r-r0)/(rim-r0); lv=0.3*(2*a)**2
            else: a=0.5+0.5*(r-rim)/(r1-rim); lv=0.3*(2-2*a)**2
            k=trail(way,a,P)*lv/0.3
            b=px[x,y]; px[x,y]=(int(min(255,b[0]+60*k)),int(min(255,b[1]+170*k)),int(min(255,b[2]+255*k)))
    return im
if __name__=='__main__':
    draw(P).save('/tmp/trail.png')
