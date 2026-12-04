import json,sys
T=json.load(open('/tmp/sess/layout-g.json'))
MAX=5366-1080; RULE=5276
def run(name,W,H,row):
    k=W/1920; cb=H; rest_b=cb-row[3]; h=row[3]-row[1]
    col=0; anyp=0; ids={}; rng={}
    for s in range(MAX+1):
        f=max(0,s+1080-RULE); b=max(rest_b,f*k+8)
        r=(row[0],cb-b-h,row[2],cb-b); c=False; a=False
        for t in T:
            ox=min(r[2],(t['x']+t['w'])*k)-max(r[0],t['x']*k); oy=min(r[3],(t['y']+t['h']-s)*k)-max(r[1],(t['y']-s)*k)
            if ox>0 and oy>0:
                a=True
                if t['x']>=288.5: c=True
                i=t['id']; i='ticker-*' if i.startswith('ticker') else i
                ids[i]=ids.get(i,0)+1; rng.setdefault(i,[s,s,0]); rng[i][1]=s; rng[i][2]=max(rng[i][2],round(ox/k,1))
        col+=c; anyp+=a
    print(name,'row',[round(v,1) for v in row],'| column word positions',col,'| any positions',anyp)
    for i,n in ids.items(): print('   ',i,n,'scroll',rng[i][0],'to',rng[i][1],'widest overlap page px',rng[i][2], 'COLUMN' if [t for t in T if t['id']==i or (i=='ticker-*' and t['id']=='ticker-0')][0]['x']>=288.5 else 'wider than column')
print('OLD 1920x1080'); run('1920x1080',1920,1080,(24,1018,311.5,1056))
print('NEW')
for W,H in [(960,540),(1280,720),(1366,768.4),(1920,1080),(2560,1440)]:
    k=W/1920; b=max(12,24*k); run(f'{W}x{round(H)}',W,H,(12*k,H-b-38*k,271.5*k,H-b))
