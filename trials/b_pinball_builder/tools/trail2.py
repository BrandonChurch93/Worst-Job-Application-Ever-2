import math,sys
sys.path.insert(0,'/tmp')
import trail as T
from PIL import Image
TURN=T.TURN
def mk(P):
    def trail(way,a,_=None):
        turns=(3*way+0.9*math.sin(way)+math.pi/2)/TURN
        n=math.floor(turns); u=turns-n; n%=3
        mid=1-abs(2*a-1)
        w=0.5+0.5*math.sin(P['threads']*a*TURN+n*2.4+P['drift']*math.sin(2*way+n))
        reach=P['ends'][0]+(P['ends'][1]-P['ends'][0])*(0.4*mid+0.6*w)
        frm=P['head']*(1-reach)
        body=((1-u)/(1-P['head']))**2 if u>=P['head'] else T.clamp((u-frm)/(P['head']-frm))**P['fall']
        grain=0.5+0.25*math.sin(P['gaps'][0]*way+a*5+n*1.7)+0.25*math.sin(P['gaps'][1]*way-a*8+n*4.1)
        hole=T.clamp((grain-(1-body)*P['cut'])/P['soft'])
        solid=body*body
        return body*(solid+(1-solid)*w*w)*hole
    return trail
sets=[dict(head=0.85,fall=1.4,ends=(0.25,1.0),threads=4,drift=0.8,gaps=(5,13),cut=0.6,soft=0.3),
      dict(head=0.85,fall=1.0,ends=(0.2,1.0),threads=5,drift=1.2,gaps=(7,17),cut=0.7,soft=0.2),
      dict(head=0.9,fall=1.8,ends=(0.3,1.0),threads=3,drift=0.6,gaps=(5,11),cut=0.5,soft=0.4)]
out=Image.new('RGB',(420*3,420))
for i,P in enumerate(sets):
    T.trail=mk(P); out.paste(T.draw(P),(420*i,0))
out.save('/tmp/trail2.png')
