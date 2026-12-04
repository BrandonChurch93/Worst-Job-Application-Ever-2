import soundfile as sf, numpy as np, glob, json, collections, sys
N=sys.argv[1]
x,sr=sf.read(glob.glob('NARRATOR-ONLY_all-voice-as-laid*LAST-MIX-line5-on-3194*.flac')[0], always_2d=True); a=np.abs(x).max(axis=1)
for name,f0,f1 in [('1',0,1000),('2',1200,1600),('3',2800,3190),('5',3190,3500),('6',6500,6900),('7',7800,8100),('S',12100,12400),('8',13340,13730),('9',13730,13924)]:
    seg=a[f0*800:f1*800]; nz=np.flatnonzero(seg>0); print('line',name,'%.2f %.2f'%(f0+nz[0]/800,f0+nz[-1]/800))
print('voice samples outside those windows', int((a>0).sum()) )
d=json.load(open('../CUTLIST-laid-bd814772-faa5bc0f_RIDER-line5-first-3194-for-3222_Lead-314AM.json')); o=json.load(open('one-%s.json'%N))
laidf=collections.defaultdict(list)
for p in o['placed']:
    if p['kind']=='cue': laidf[p['frame']].append(p['cue'])
cc={'pin-bumper','sling','flipper','spinner','pin-target','pin-bell','pin-kick','flipper-save','plunger','doors-slam','firehouse-take','inbox-take','ball-drop','scoop-kick'}
hits=[e for e in d['events'] if e['unit']=='pinball' and e['name'].startswith('hit:')]
tot=collections.Counter(); snd=collections.Counter()
for e in hits:
    b='first ball' if e['name'].split(':')[1]=='0' else 'balls 1 to 5'
    tot[b]+=1; snd[b]+=any(c in cc for c in laidf.get(e['frame'],[]))
print(dict(tot),dict(snd), 'frames',min(e['frame'] for e in hits),max(e['frame'] for e in hits))
print('ball-ball events', [e['name'] for e in d['events'] if 'ball:' in e['name'] or 'ball-ball' in e['name']][:3])
