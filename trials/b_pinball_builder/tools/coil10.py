import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil6 as k, coil as c, coil3 as c3
GREY=(-14,14,13.25,60,-2.5,0)
FR=[6564,6570,6576,6582,6588,6590,6596,6602,6608,6614,6620,6622,6624,6626,6628,6630,6632,6634,6636]
def bvis(q):
    if not q['beacon']: return 0
    x,y,r=q['beacon']; return max(0,min(2*r, x+r, 960-(x-r), y+r, 540-(y-r))) if (-r<x<960+r and -r<y<540+r) else 0
def met(p0,p1,e=0.5):
    o=k.run(p0,p1,e,frames=FR); m={}
    m['x36']=o[-1]['x']; m['y36']=o[-1]['y']; m['s36']=o[-1]['s']
    m['ylo']=min(q['y'] for q in o); m['yhi']=max(q['y'] for q in o)
    m['slo']=min(q['s'] for q in o); m['shi']=max(q['s'] for q in o)
    m['xlo']=min(q['x']-q['s']/2 for q in o); m['xhi']=max(q['x']+q['s']/2 for q in o)
    m['beacon']=max(bvis(q) for q in o if 6622<=q['f']<=6634)
    g=[]; pol=None
    for q in o:
        C=k.cam(q['eye'],q['at'])
        if q['f']<=6590: g.append(k.share(C,GREY))
        if q['f']==6636: pol=k.share(C,k.POLICE)
    m['grey']=max(g); m['police']=pol
    m['near']=min(np.hypot(q['eye'][0]-5.2,q['eye'][1]-5.43) for q in o)
    m['inbox']=any(3.95<q['eye'][0]<7.05 and 2.0<q['eye'][1]<4.1 and q['eye'][2]<0.1 for q in o)
    m['east']=max(q['eye'][0] for q in o)
    m['eye']=[round(float(v),2) for v in o[-1]['eye']]; m['eye0']=[round(float(v),2) for v in o[0]['eye']]
    return m
def pen(m):
    p=0
    p+=max(0,780-m['x36'])/10+max(0,m['x36']-850)/10
    p+=max(0,185-m['ylo'])/10+max(0,m['yhi']-355)/10
    p+=max(0,118-m['slo'])/10+max(0,m['shi']-250)/10
    p+=max(0,-m['xlo'])/10+max(0,m['xhi']-960)/10
    p+=max(0,m['beacon']-30)/10
    p+=max(0,m['grey']-0.16)*40+max(0,m['police']-0.22)*40
    p+=max(0,2.3-m['near'])*10+(10 if m['inbox'] else 0)+max(0,m['east']-9.9)*10
    return p
if __name__=='__main__':
    import itertools
    mode=sys.argv[1]
    if mode=='starts':
        for p1 in ([-210,3.9,0.85,0.35,0.1,-1.25],[-240,3.2,1.2,0.5,0,-1.25]):
            for A0,R0,H0,tz0 in itertools.product([-90,-105],[4.6,3.9],[2.75,1.9,1.2,0.6],[1.6,1.0]):
                m=met([A0,R0,H0,0,0,tz0],p1)
                print(p1[0],[A0,R0,H0,tz0],'grey %.2f police %.2f beacon %d | x36 %d y %d..%d ball %d..%d east %.2f eye0 %s pen %.1f'%(m['grey'],m['police'],m['beacon'],m['x36'],m['ylo'],m['yhi'],m['slo'],m['shi'],m['east'],m['eye0'],pen(m)))
