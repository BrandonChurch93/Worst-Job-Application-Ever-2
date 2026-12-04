import json, sys, itertools
def load(log):
    out={}
    for line in open(log):
        if line.startswith('EM '):
            _,f,j=line.split(' ',2); out[int(f)-3516]=json.loads(j)['all']
    return out
def choose(L,pool=6):
    L=[dict(x=e[0],y=e[1],z=e[2],p=e[3],r=e[4],tag=e[5] if len(e)>5 else '') for e in L]
    w=lambda l:l['p']*l['r']
    while len(L)>pool:
        best=None
        for i in range(len(L)):
            for j in range(i+1,len(L)):
                a,b=L[i],L[j]
                c=((a['x']-b['x'])**2+(a['y']-b['y'])**2+(a['z']-b['z'])**2+1)*min(w(a),w(b))
                if best is None or c<best[0]: best=(c,i,j)
        c,i,j=best; a,b=L[i],L[j]; wa,wb=w(a),w(b)
        L[i]=dict(x=(a['x']*wa+b['x']*wb)/(wa+wb),y=(a['y']*wa+b['y']*wb)/(wa+wb),z=(a['z']*wa+b['z']*wb)/(wa+wb),p=a['p']+b['p'],r=max(a['r'],b['r']),tag=(a['tag']+'+'+b['tag']))
        del L[j]
    return L
if __name__=='__main__':
    em=load('/tmp/E-d12.log')
    for n in em:
        base=[e for e in em[n] if not (e[3]==14)]
        print('frame',n,'without mine',len(base))
        for p,lift,r in [(4,0.3,2.2),(2.5,0.2,6),(4,0.3,1.2),(6,0.4,1.5),(3,0.25,3),(8,0.5,1.3)]:
            me=[e for e in em[n] if e[3]==14 and e[5].startswith('1/0.97')][0]
            mine=[me[0],me[1],-192+lift*96,p,r*96,'MINE']
            res=choose([e[:5]+['o'] for e in base]+[mine])
            m=[l for l in res if 'MINE' in l['tag']][0]
            print('  p',p,'lift',lift,'reach',r,'->', 'ALONE' if m['tag']=='MINE' else 'JOINED '+m['tag'], 'at',round(m['x']-mine[0]),round(m['y']-mine[1]),round(m['z']-mine[2]),'p',round(m['p'],2),'reach',m['r'])
