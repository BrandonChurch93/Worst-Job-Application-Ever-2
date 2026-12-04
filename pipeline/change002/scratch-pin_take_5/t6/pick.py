import sys,json
rows=[];errs={}
for l in open(sys.argv[1]):
    if ' SCAN ' not in l:
        e=l.split('Error:')[-1].strip()[:70]; errs[e]=errs.get(e,0)+1; continue
    a=l.split(' SCAN ');o=json.loads(a[1]);o['k']=a[0];rows.append(o)
tmax=float(sys.argv[2]) if len(sys.argv)>2 else 30
bmin=float(sys.argv[3]) if len(sys.argv)>3 else 3
hmax=float(sys.argv[4]) if len(sys.argv)>4 else 6
key=sys.argv[5] if len(sys.argv)>5 else 'total'
ok=[o for o in rows if o['total']<=tmax and o['toBlow']>=bmin and o['homeOff']<=hmax and o['homeF']<o['dropF']-2]
ok.sort(key=lambda o:o[key])
print(len(rows),'rows',len(ok),'ok',errs)
for o in ok[:int(sys.argv[6]) if len(sys.argv)>6 else 25]:
    print(o['k'],'| th',o['th'],'own',o['own'],'off',o['off'],'at',o['at'],'nUp',o['nUp'],'give',o['give'],'kept10',o['kept10'],'homeOff',o['homeOff'],'homeF',o['homeF'],'cone',o['cone'],'toBlow',o['toBlow'],'dropF',o['dropF'],'way2',o['way2'],'rollF',o['rollF'],'TOTAL',o['total'],'land10',o['land10'],'along10',o['along10'],'click10',o['click10'])
