import json,math
d=json.load(open('/tmp/path.json'))
s=d['steps']
sp=[math.hypot(s[i]['x']-s[i-1]['x'],s[i]['y']-s[i-1]['y'])*240 for i in range(1,len(s))]
print('speed each 0.2 s (median,max):',' '.join(f"{sorted(sp[k:k+48])[len(sp[k:k+48])//2]:.0f}/{max(sp[k:k+48]):.0f}" for k in range(0,len(sp),48)))
print(' '.join(f"{e['t']:.2f}:{e['name'][14:].replace('bumper','cup').replace(':3','')}({min(s,key=lambda q:abs(q['t']-e['t']))['x']-10:.1f},{min(s,key=lambda q:abs(q['t']-e['t']))['y']-26.5:.1f})" for e in d['events']))
