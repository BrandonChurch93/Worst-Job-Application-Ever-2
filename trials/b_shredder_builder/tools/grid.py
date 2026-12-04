import sys, itertools, him, views, scan
R=him.rows('cam8.jsonl')
def ev(v,frames):
    c=him.cam(views.raw(v)); ws=[];tops=[];bots=[];x0=[];x1=[]
    for f in frames:
        pts=him.outline(R[f],c); xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
        ws.append(max(xs)-min(xs)); tops.append(min(ys)); bots.append(max(ys)); x0.append(min(xs)); x1.append(max(xs))
    m=him.proj(c,668,800,34); a=him.proj(c,616,800,34); b=him.proj(c,720,800,34)
    mark=views.state(views.box(c,640,827,696,838,36)); kn=him.proj(c,732.7,825,44)
    return dict(w=min(ws),top=min(tops),bot=max(bots),x0=min(x0),x1=max(x1),m=m,gap=abs(b[0]-a[0]),glass=scan.glass(c),mark=mark,kn=kn)
if __name__=='__main__':
    frames=[int(x) for x in sys.argv[1].split(',')]
    res=[]
    for tilt,az,d,dx,dy,fov in itertools.product([40,46,52,58,64],[-12,0,12,24],[300,340,380,420],[-20,-6,8],[40,56,72,88],[22,26]):
        v=[tilt,az,d,dx,dy,10,fov,0]; e=ev(v,frames)
        ok=e['w']>=340 and e['top']>=80 and e['x0']>40 and e['x1']<1880 and e['gap']>=300 and e['glass']<=0.167 and 560<e['m'][0]<1360 and 600<e['m'][1]<1000 and e['mark']!='CUT'
        if ok: res.append((e['glass'],v,e))
    res.sort(key=lambda t:t[0])
    print(len(res))
    for g,v,e in res[:25]: print(v,'w %d top %d bot %d mouth (%d,%d) gap %d glass %.2f mark %s'%(e['w'],e['top'],e['bot'],e['m'][0],e['m'][1],e['gap'],e['glass'],e['mark']))
