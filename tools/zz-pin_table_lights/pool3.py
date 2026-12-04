# Plays the page's joining of lamps for every frame the steel ball's light is up: as laid, and with the light and its black light in the
# places of the two far lights. Says, frame by frame, whether the other lamps come out of the pool as they do as laid.
import json,sys
Q=float(sys.argv[1]) if len(sys.argv)>1 else 1.0      # the pair's cost, as a share of what the two far lights cost
HIGH=float(sys.argv[2]) if len(sys.argv)>2 else 48.0  # the black light's height over the light, pixels
em={}
for line in open('/tmp/E-all.log'):
    if line.startswith('EM '):
        _,f,j=line.split(' ',2); em[int(f)-3516]=json.loads(j)['all']
def name(e):
    x,y,z,p,r,c,s=e[:7]
    if c=='0.9/0.95/1': return 'MINE'
    k={(163,-3766):'winWhite',(0,-3852):'winGold',(-163,-3766):'winRed',(320,-3772):'L320',(109,-3671):'FX109',(277,-3681):'FX277',(0,-4212):'plate',(-48,-1476):'door',(0,-1442):'gold',(-528,-3377):'house',(-528,-3348):'houseRed'}.get((x,y))
    return k or ('HIS' if c=='1/0.74/0.38' else f'x{x}y{y}')
w=lambda l:l['p']*l['r']
cost=lambda a,b:((a['x']-b['x'])**2+(a['y']-b['y'])**2+(a['z']-b['z'])**2+1)*min(w(a),w(b))
def choose(L,pool=6):
    L=[dict(l) for l in L]; steps=[]
    while len(L)>pool:
        best=None
        for i in range(len(L)):
            for j in range(i+1,len(L)):
                c=cost(L[i],L[j])
                if best is None or c<best[0]: best=(c,i,j)
        c,i,j=best; a,b=L[i],L[j]; wa,wb=w(a),w(b)
        steps.append((round(c/1e6,2),'+'.join(a['tag']),'+'.join(b['tag'])))
        L[i]=dict(x=(a['x']*wa+b['x']*wb)/(wa+wb),y=(a['y']*wa+b['y']*wb)/(wa+wb),z=(a['z']*wa+b['z']*wb)/(wa+wb),p=a['p']+b['p'],r=max(a['r'],b['r']),tag=a['tag']+b['tag'])
        del L[j]
    return sorted('+'.join(sorted(l['tag'])) for l in L),steps
ok=[];bad=[]
for n in sorted(em):
    if n<490 or n>521: continue
    L=[dict(x=e[0],y=e[1],z=e[2],p=e[3],r=e[4],tag=[name(e)]) for e in em[n]]
    laid=[l for l in L if l['tag']!=['MINE']]; mine=[l for l in L if l['tag']==['MINE']]
    if not mine: print(n,'no light of mine in the log'); continue
    d=[l for l in laid if l['tag']==['door']]; g=[l for l in laid if l['tag']==['gold']]
    if not d or not g: print(n,'door or gold not lit'); continue
    C=cost(d[0],g[0])
    level=min(1,(n-490+1)/3)
    M=dict(x=mine[0]['x'],y=mine[0]['y'],z=-144,p=1800*level,r=100.8,tag=['MINE'])
    B=dict(x=M['x'],y=M['y'],z=-144+HIGH,p=Q*C/(HIGH*HIGH+1)/100.8,r=100.8,tag=['BLACK'])
    others=[l for l in laid if l['tag'] not in (['door'],['gold'])]
    g0,s0=choose(laid); g1,s1=choose(others+[M,B])
    a=set(g0)-{'door+gold','door','gold'}; b=set(g1)-{'MINE','BLACK','BLACK+MINE'}
    near=min((cost(M,x),x['tag'][0]) for x in others)
    same=a==b and len(a)+ (1 if 'door+gold' in g0 else 2)==6
    (ok if same else bad).append(n)
    print(n,len(laid),'lights; as laid door and gold','ONE' if 'door+gold' in g0 else 'TWO' if 'door' in g0 and 'gold' in g0 else 'OTHER','; dearest join as laid',max(s[0] for s in s0) if s0 else 0,'; the pair',round(Q*C/1e6,2),'; nearest to mine',round(near[0]/1e6,2),near[1],'; SAME' if same else f'; DIFFERENT\n    laid {g0}\n         {s0}\n    on   {g1}\n         {s1}')
print('same',ok); print('different',bad)
