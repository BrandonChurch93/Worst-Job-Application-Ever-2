import json
d=json.load(open('/tmp/r10/row-list-spaced.json'))
def zones(f):
    r=d[f][2]; ds=sorted([s for s in r if s[0].startswith('progress-') and s[0][9:].isdigit()],key=lambda s:s[5]); hd=[s for s in r if s[0]=='heading']
    if len(ds)<2: return None
    k=(ds[-1][5]-ds[0][5])/2/max(1e-6,(ds[-1][1]-ds[0][1]))
    ys=[s[6]/2 for s in ds]; xs=[s[5]/2 for s in ds]
    rz=(min(xs)-60*k, min(ys)-90*k, max(xs)+60*k, max(ys)+95*k); hz=None
    if hd:
        h=hd[0]; hx,hy=h[5]/2,h[6]/2; hz=(hx-h[3]*k/2-10, hy-h[4]*k/2-12, hx+h[3]*k/2+30, hy+h[4]*k/2+12)
    return k,rz,hz
hit=lambda z: z is not None and z[2]>=0 and z[0]<=959 and z[3]>=0 and z[1]<=539
inr=[]; inh=[]
for f in range(len(d)):
    z=zones(f)
    inr.append(bool(z and hit(z[1]))); inh.append(bool(z and hit(z[2])))
def runs(a):
    out=[]; s=None
    for i,v in enumerate(a+[False]):
        if v and s is None: s=i
        if not v and s is not None: out.append((s,i-1)); s=None
    return out
both=[a or b for a,b in zip(inr,inh)]
R=runs(both); print('runs where my row zone or heading zone touches the frame:',len(R),'frames',sum(b-a+1 for a,b in R))
for a,b in R:
    print(a,b,b-a+1,d[a][1],d[b][1],'row-only' if not any(inh[a:b+1]) else '', 'heading-only frames %d'%sum(1 for i in range(a,b+1) if inh[i] and not inr[i]))
json.dump(R,open('/tmp/r10/runs-zone.json','w'))
