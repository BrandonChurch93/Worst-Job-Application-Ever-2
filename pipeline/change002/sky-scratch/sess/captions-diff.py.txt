import json,sys
a,b=[json.load(open(p)) for p in sys.argv[1:3]]
print([(x['id'],x['frame'],y['frame']-x['frame']) for x,y in zip(a['lines'],b['lines']) if y['frame']!=x['frame']])
print(sum(1 for x,y in zip(a['captions'],b['captions']) if (x['first'],x['last'])!=(y['first'],y['last'])),'of',len(a['captions']))
