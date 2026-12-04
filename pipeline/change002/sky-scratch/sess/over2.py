import json
T=json.load(open('/tmp/sess/layout-g.json'))
MAX=5366-1080; RULE=5276
def grp(i):
    p=i.split('-'); return p[0]
def run(name,W,H,row,lift=True):
    k=W/1920; cl=0; ct=0; cb=H
    rest_b=cb-row[3]; h=row[3]-row[1]
    col=0; full={}; colg={}
    for s in range(MAX+1):
        f=max(0,s+1080-RULE); b=max(rest_b,f*k+8) if lift else rest_b
        r=(row[0],cb-b-h,row[2],cb-b); c=False; fl=set()
        for t in T:
            ox=min(r[2],(t['x']+t['w'])*k)-max(r[0],t['x']*k); oy=min(r[3],(t['y']+t['h']-s)*k)-max(r[1],(t['y']-s)*k)
            if ox>0 and oy>0:
                if t['x']>=288.5: c=True; colg[grp(t['id'])]=colg.get(grp(t['id']),0)+1
                else: fl.add(grp(t['id']))
        col+=c
        for g in fl: full[g]=full.get(g,0)+1
    print(name,'row',[round(v,1) for v in row],'column positions',col,colg,'| full-width things',full)
print('OLD (c48ec163)')
run('960x540',960,540,(12,501,222.9,528)); run('1280x720',1280,720,(16,676,232.9,704)); run('1366x768',1365.4,768,(17.4,722.7,237,750.9)); run('1920x1080',1920,1080,(24,1018,311.5,1056))
print('NEW (formula: left 12, wide 259.5, high 38 of 1920, bottom max(12px, 24u))')
for W,H in [(960,540),(1280,720),(1366,768.4),(1920,1080),(2560,1440)]:
    k=W/1920; b=max(12,24*k); run(f'{W}x{round(H)}',W,H,(12*k,H-b-38*k,271.5*k,H-b))
