import sys; sys.path.insert(0,'/tmp')
from throwlaw5 import *
from PIL import Image
NAME={6917:'35.98',6918:'36.00',6919:'36.02',6920:'36.03',6921:'36.05'}
M={}
for F in NAME:
    a=np.asarray(Image.open('/tmp/thr11/ab-%s.png'%NAME[F]).convert('RGB')).astype(int)
    m=((a[:,:,0]>185)&(a[:,:,0]-a[:,:,2]>105)).astype(float)
    M[F]=np.cumsum(np.cumsum(np.pad(m,((1,0),(1,0))),0),1)
def flame(F,x,y,r):
    if F not in M: return 0
    x0=int(max(0,x-r)); x1=int(min(960,x+r)); y0=int(max(0,y-r)); y1=int(min(540,y+r))
    if x1<=x0 or y1<=y0: return 1
    c=M[F]; return (c[y1,x1]-c[y0,x1]-c[y1,x0]+c[y0,x0])/((x1-x0)*(y1-y0))
SITES=np.array([[-118,-3755],[230,-3747],[-182,-3675],[-71,-3826],[-180,-3832]])
def judge(law,flyf=fly,show=0):
    A=table(law,flyf)
    vanish=[];emerge=[]
    for k,d in A.items():
        seq=[(F,p) for F,p in sorted(d.items()) if -20<=p['x']<=980 and -20<=p['y']<=560]
        st=''.join('1' if p['keep']>=0.999 else ('h' if p['keep']>0 else '0') for F,p in seq)
        if '1' not in st: continue
        core=st.strip('0')
        if 'h' in st or '0' in core or st[0]=='0' and False:
            (vanish if not (st.lstrip('0h').count('0')+st.lstrip('0h').count('h')==0) else emerge).append((k,st,seq[0][0]))
    def seen(F,p): return p['keep']>=0.999 and p['px']>=24 and p['px']/2<=p['x']<=960-p['px']/2 and p['px']/2<=p['y']<=540-p['px']/2 and flame(F,p['x'],p['y'],p['px']/2)<0.35
    W={F:{k:d[F] for k,d in A.items() if F in d and seen(F,d[F]) and d[F]['x']<d[F]['hx']} for F in (6919,6920,6921)}
    E={F:{k:d[F] for k,d in A.items() if F in d and seen(F,d[F]) and d[F]['x']>d[F]['hx']} for F in (6919,6920,6921)}
    S=sorted(set(W[6919])&set(W[6920])&set(W[6921]))
    def diag(F):
        if len(S)<2: return 0
        xs=[W[F][k]['x'] for k in S]; ys=[W[F][k]['y'] for k in S]; return math.hypot(max(xs)-min(xs),max(ys)-min(ys))
    near=0; least=1e9
    for a in range(len(S)):
        for c in range(a):
            ds=[math.hypot(W[F][S[a]]['x']-W[F][S[c]]['x'],W[F][S[a]]['y']-W[F][S[c]]['y']) for F in (6919,6920,6921)]
            least=min(least,min(ds)); near+= max(ds)<30
    r=dict(vanish=vanish,emerge=emerge,nW=[len(W[F]) for F in W],nE=[len(E[F]) for F in E],S=S,grow=(diag(6921)/diag(6919) if diag(6919) else 0),diag=[round(diag(F)) for F in W],least=least,near=near,W=W,E=E,A=A)
    return r
if __name__=='__main__':
    law=dict(aim=((10+1.04)*96-960, 540-(37.75+6.42)*96),spread=0.44,out=(8,18),up=(-2,3),life=(13/60,17/60),reach=(34,72),skip=(0.45,0.6,1.2),rest=4/60,stray=(0.6,-0.96,1.5,2.4))
    r=judge(law)
    print('NOW vanish',len(r['vanish']),[ (k[0][-3:],k[1],s,f) for k,s,f in r['vanish']]); print('emerge',[(k[0][-3:],k[1],s) for k,s,f in r['emerge']]); print('west',r['nW'],'east',r['nE'],'common',len(r['S']),r['S'],'diag',r['diag'],'grow %.2f'%r['grow'],'least %.0f'%r['least'],'near',r['near'])
