import sys, json, math, collections, csv
sys.path.insert(0,'.')
from lib import *
SPF=800
L=lambda n: json.load(open('pin/mix/film-%s.json'%n))
no,b,a,off,old=L('notouch'),L('lower'),L('seen-knocks'),L('seenoff'),L('seen-knocks-before-rule')
print('mix sha256: both off %s | hits only %s | seen events sent, switch off %s | hits and seen %s (before the rule %s)'%(no['sha256'][:16],b['sha256'][:16],off['sha256'][:16],a['sha256'][:16],old['sha256'][:16]))
ist=lambda p,pre: p.get('cue','').startswith(pre)
named=lambda ev: ev.split(':')[3]=='0' or ev.split(':')[1] in('bat','bumper','sling','target','gate')
base={(p['event'],p['frame']):p for p in b['placed'] if ist(p,'touch-')}
def proof1(a,tag):
    T=[p for p in a['placed'] if ist(p,'touch-')]; S=[p for p in a['placed'] if ist(p,'seen-')]
    ch=[p for p in T if abs(base[(p['event'],p['frame'])]['gainDb']-p['gainDb'])>0.01]
    print('PROOF 1 (%s): true hits whose level moved: %d (lower %d, higher %d); seen knocks laid %d'%(tag,len(ch),sum(1 for p in ch if p['gainDb']<base[(p['event'],p['frame'])]['gainDb']),sum(1 for p in ch if p['gainDb']>base[(p['event'],p['frame'])]['gainDb']),len(S)))
    for p in ch:
        k,thing,ball,speed=p['event'][6:].split(':'); o=base[(p['event'],p['frame'])]['gainDb']
        near=sorted([s for s in S if abs(s['frame']-p['frame'])<6], key=lambda s:-float(s['event'].split(':')[4]))
        faster=[s for s in near if float(s['event'].split(':')[4])>float(speed)]
        who='; '.join('%s on frame %d'%(s['event'],s['frame']) for s in (faster or near)) or 'none within 6 frames'
        print('  frame %d | ball %s | sort %s on %s | speed %s | %.1f -> %.1f dB | %s | seen knock: %s'%(p['frame'],'clear' if ball=='0' else 'steel.'+ball,k,thing,speed,o,p['gainDb'],'CLEAR BALL OR NAMED THING' if named(p['event']) else 'steel ball, no cue of its own name',who))
    return T,S
proof1(old,'as laid at 09:50Z, before the rule')
T,S=proof1(a,'with the rule')
keep=[p for p in T if named(p['event'])]
print('true hits of the clear ball or of a named thing: %d; of them moved in level by the seen knocks: %d'%(len(keep),sum(1 for p in keep if abs(base[(p['event'],p['frame'])]['gainDb']-p['gainDb'])>0.01)))
oldS={p['event']:p['gainDb'] for p in old['placed'] if ist(p,'seen-')}
for p in S:
    if abs(oldS[p['event']]-p['gainDb'])>0.01: print('  seen knock that stepped down or moved: frame %d %s %.1f -> %.1f dB'%(p['frame'],p['event'],oldS[p['event']],p['gainDb']))
n=0
for p in S:
    k,thing,ball,speed,step=p['event'][5:].split(':'); full=60 if k=='ball' else 40
    e=min(0,max(-20,20*math.log10(max(float(speed),1e-6)/full)))
    if p['gainDb']-e<-0.5: n+=1
g=sorted(p['gainDb'] for p in S); print('seen knocks laid %d: %s; lowered under their speed level %d; lowest %.1f median %.1f highest %.1f dB; more than 24 dB under full %d; at 0 cents %d'%(len(S),dict(collections.Counter(p['cue'] for p in S)),n,g[0],g[len(g)//2],g[-1],sum(1 for x in g if x<-24),sum(1 for p in S if p.get('cents',0)==0)))
R={r['event']:r for r in csv.DictReader(l for l in open('pin/pinball-seen-knocks-cb4be3a6.csv') if not l.startswith('#'))}
print('on the throw frame of the list: %d of %d'%(sum(1 for p in S if p['frame']==int(R[p['event']]['film_frame'])),len(S)))
print('true hits laid %d, silent %d; more than 24 dB under full: hits only %d, with seen knocks %d'%(len(T),len(a['touchSilent']),sum(1 for v in base.values() if v['gainDb']<-24),sum(1 for p in T if p['gainDb']<-24)))
def dens(P,w=60):
    fr=sorted(p['frame'] for p in P); best=(0,0); j=0
    for i,f in enumerate(fr):
        while fr[i]-fr[j]>=w: j+=1
        if i-j+1>best[0]: best=(i-j+1,fr[j])
    return best
print('densest second (60 film frames): seen knocks alone %d from frame %d; true hits alone %d from frame %d; both %d from frame %d'%(*dens(S),*dens(T),*dens(T+S)))
key=lambda p: json.dumps(p,sort_keys=True)
own=lambda j: [p for p in j['placed'] if not ist(p,'touch-') and not ist(p,'seen-')]
pin=lambda P:[p for p in P if 4758<=p.get('frame',-1)<=7277]
def diff(X,Y):
    x,y=collections.Counter(map(key,X)),collections.Counter(map(key,Y)); return sum(((x-y)+(y-x)).values())
A,B=own(a),own(b)
print('PROOF 2: everything placed that is neither a touch nor a seen knock (cues with their own name, lines): whole film %d with hits only, %d with seen knocks, differing in any field (frame, sample, sound, length, pan, level, cents) %d; in the pinball scene 4758 to 7277: %d and %d, differing %d'%(len(B),len(A),diff(A,B),len(pin(B)),len(pin(A)),diff(pin(A),pin(B))))
print('master gain: hits only %s dB, with seen knocks %s dB; lufs %s and %s'%(b.get('gainDb'),a.get('gainDb'),b.get('lufs'),a.get('lufs')))
on=sf.read('pin/mix/film-seen-knocks.wav',start=6240*SPF,stop=6990*SPF,dtype='float64')[0]/10**(a['gainDb']/20); of=sf.read('pin/mix/film-lower.wav',start=6240*SPF,stop=6990*SPF,dtype='float64')[0]/10**(b['gainDb']/20)
for n,y in (('with hits and seen knocks',on.mean(axis=1)),('the added part alone',(on-of).mean(axis=1))):
    m=measure(y,SR); print('pitch measure, frames 6240 to 6990, %s: %s share %.3f'%(n,m['cls'],m['tonalShare']))
TB=[p for p in b['placed'] if ist(p,'touch-')]
print('PROOF 3: true hits with hits only %d, with the seen knocks on %d; differing in level, frame, sample or any other field: %d'%(len(TB),len(T),diff(T,TB)))
r2=L('seen-knocks-rule-2'); o2={p['event']:p['gainDb'] for p in r2['placed'] if ist(p,'seen-')}
for p in sorted(S,key=lambda p:p['frame']):
    k,thing,ball,speed,step=p['event'][5:].split(':'); full=60 if k=='ball' else 40
    e=min(0,max(-20,20*math.log10(max(float(speed),1e-6)/full)))
    if p['gainDb']-e<-0.5: print('  lowered seen knock: frame %d | %s | by speed %.1f, laid %.1f dB (%+.0f)%s'%(p['frame'],p['event'],e,p['gainDb'],p['gainDb']-e,'' if abs(o2[p['event']]-p['gainDb'])<0.01 else ' | was %.1f in the second cut'%o2[p['event']]))
for p in S:
    k,thing,ball,speed,step=p['event'][5:].split(':'); full=60 if k=='ball' else 40
    e=min(0,max(-20,20*math.log10(max(float(speed),1e-6)/full)))
    if not p['gainDb']-e<-0.5 and abs(o2[p['event']]-p['gainDb'])>0.01: print('  seen knock now at its speed level: frame %d | %s | %.1f dB, was %.1f in the second cut'%(p['frame'],p['event'],p['gainDb'],o2[p['event']]))
