import json,sys
T=json.load(open('/tmp/sess/layout-g.json'))
MAX=5366-1080; RULE=5276
def run(name, canvas, rest, lift):
    cl,ct,cr,cb=canvas; k=(cr-cl)/1920
    base=cb-rest[3]; h=rest[3]-rest[1]
    worst=(0,None,None); n=0; first=None; foot=[]
    air_min=1e9
    for s in range(0,MAX+1):
        f=max(0,s+1080-RULE)
        b=max(base, f*k+8) if lift else base
        r=(rest[0], cb-b-h, rest[2], cb-b)
        hit=False
        for t in T:
            x0=cl+t['x']*k; x1=cl+(t['x']+t['w'])*k; y0=ct+(t['y']-s)*k; y1=ct+(t['y']+t['h']-s)*k
            ox=min(r[2],x1)-max(r[0],x0); oy=min(r[3],y1)-max(r[1],y0)
            if ox>0 and oy>0:
                hit=True
                if ox*oy>worst[0]: worst=(ox*oy,(t['id'],round(ox,1),round(oy,1)),s)
                if s==MAX: foot.append((t['id'],round(ox,1),round(oy,1)))
            elif s==MAX and ox>-8 and oy>-8:
                foot.append((t['id'],'air',round(max(-ox,-oy),1)))
            if s==MAX and ox>0: air_min=min(air_min, -oy) if oy<=0 else air_min
        if hit:
            n+=1
            if first is None: first=s
    print(name,'lift' if lift else 'old','| foot: row',[round(v,1) for v in (rest[0], cb-max(base,(MAX+1080-RULE)*k+8 if lift else base)-h, rest[2], cb-max(base,(MAX+1080-RULE)*k+8 if lift else base))],'overlaps',foot,'least air to a word in the row\'s columns',round(air_min,1),'| all scroll: positions with a word under the row',n,'of',MAX+1,'worst',worst)
rows=json.load(open(sys.argv[1]))
for name,canvas,rest in rows:
    run(name,canvas,rest,False); run(name,canvas,rest,True)
