# round 6, fifth try: the share of the body on each past frame comes straight from that frame's slow share (the film eases into the slow over some 18 film frames, MEASURED), not from a sum. Applies to the p_sp24 state.
import sys
T=sys.argv[1]
L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
old='''      float sumS = 0.0;
      for (int i = 0; i <= ${RIDE.slowBody.spread}; i++) sumS += uPast[int(km + float(i) + 0.5)].w;
      float mo = clamp(sumS / ${RIDE.slowBody.spread.toFixed(1)}, 0.0, 1.0);
      vec4 pj = uPast[int(km + 0.5)];
'''
new='''      vec4 pj = uPast[int(km + 0.5)];
      float mo = clamp((pj.w - ${RIDE.slowBody.morph[0]!.toFixed(2)}) / ${(RIDE.slowBody.morph[1]! - RIDE.slowBody.morph[0]!).toFixed(2)}, 0.0, 1.0);
'''
assert s.count(old)==1
s=s.replace(old,new)
old2="how far the change from the streak to the body had gone (the slow share of the film summed over the frames before it, whole after RIDE.slowBody.spread slow frames)"
assert s.count(old2)==1
s=s.replace(old2,"how far the change from the streak to the body had gone (from how slow the film was then, between the two numbers of RIDE.slowBody.morph)")
open(L,'w').write(s)
P=T+'/src/table/pinfx.ts'; c=open(P).read()
for a,b in [("past: 10, mean: 7, spread: 3,","past: 10, mean: 6,"),("morph: [0.15, 0.7],","morph: [0.08, 0.3],")]:
    assert c.count(a)==1,(a,c.count(a)); c=c.replace(a,b)
open(P,'w').write(c)
print('p_sp25 applied to',T)
