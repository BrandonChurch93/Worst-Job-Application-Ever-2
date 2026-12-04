import json,sys
rows=json.load(open('/tmp/sess/r4/rows-a.json'))
n3=[r for r in rows if r['name']=='N3']; l3=[r for r in rows if r['name']=='line3']
print('N3 frames',len(n3),n3[0]['frame'],n3[-1]['frame'],'cols',n3[0]['x0'],n3[0]['x1'])
def s(r,k,a,b): return sum(r[k][a:b])
him=[(r['frame'],s(r,'him',133,189)) for r in n3 if s(r,'him',133,189)]
print('N3 band: frames with his cover in rows 133..188 (box and 12 px round):',len(him),him[:5])
box=[(r['frame'],s(r,'mark',145,177)) for r in n3 if s(r,'mark',145,177)]
print('N3 band: frames with not-page px inside the box rows 145..176:',len(box),box[:8], 'most',max([b for _,b in box],default=0))
sh=[(r['frame'],s(r,'mark',139,187)) for r in n3 if s(r,'mark',139,187)]
print('N3 band: frames with not-page px inside rows 139..186 (shade):',len(sh),'most',max([b for _,b in sh],default=0), sh[:3], sh[-2:])
# top-most and bottom-most row of marks between 100 and 240 per frame
import collections
tops=collections.Counter(); 
for r in n3:
    up=[y for y in range(100,160) if r['mark'][y]]; dn=[y for y in range(160,240) if r['mark'][y]]
    tops[(max(up) if up else None, min(dn) if dn else None)]+=1
print('N3: (last marked row above 160, first marked row from 160) -> frames:',sorted(tops.items(),key=lambda t:-t[1])[:12])
print('line3 frames',len(l3),l3[0]['frame'],l3[-1]['frame'],'cols',l3[0]['x0'],l3[0]['x1'])
ph=[r for r in l3 if 2821<=r['frame']<=3003]
hf=[r['frame'] for r in ph if s(r,'him',478,535)]
print('line3 now: frames with his cover in rows 478..534:',len(hf),hf[:1],hf[-1:])
hb=[r['frame'] for r in ph if s(r,'him',490,523)]
print('line3 now: frames with his cover in the box rows 490..522:',len(hb),hb[:1],hb[-1:])
top=min((min([y for y in range(540) if r['him'][y]],default=999),r['frame']) for r in ph)
print('his topmost row in the columns over 2821..3003:',top)
for dy in range(0,-420,-1):
    a=int(490.5+dy)-12; b=int(522+dy+0.999)+12
    h=sum(1 for r in ph if s(r,'him',max(0,a),b)); 
    if h==0:
        m=sum(1 for r in ph if s(r,'mark',max(0,a),b)); mm=max(s(r,'mark',max(0,a),b) for r in ph)
        print('first shift with 0 frames of him (12 px round counted): dy',dy,'box top',490.5+dy,'lower edge',522+dy,'at 1920:',2*(522+dy),'| frames with not-page px there:',m,'most',mm); break
for dy in range(0,-420,-1):
    a=int(490.5+dy); b=int(522+dy+0.999)
    if sum(1 for r in ph if s(r,'him',a,b))==0:
        print('first shift with 0 frames of him in the bare box: dy',dy); break
# per row over phrase: any mark
anym=[sum(1 for r in ph if r['mark'][y]) for y in range(540)]; anyh=[sum(1 for r in ph if r['him'][y]) for y in range(540)]
def runs(v):
    out=[];st=None
    for y,x in enumerate(v):
        if x and st is None: st=y
        if not x and st is not None: out.append((st,y-1)); st=None
    if st is not None: out.append((st,len(v)-1))
    return out
print('rows with not-page px on any frame 2821..3003:',runs(anym))
print('rows with his cover on any frame 2821..3003:',runs(anyh))
p1=[r for r in l3 if r['frame']>=3004]
print('rows with his cover on 3004..3017:',runs([sum(1 for r in p1 if r['him'][y]) for y in range(540)]))
