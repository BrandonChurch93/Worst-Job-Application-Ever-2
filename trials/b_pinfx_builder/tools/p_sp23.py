# round 6, third try: no chain. The fire's way is the streak's way turned toward the body's way by a share that grows with the film frames the film has been slow (the sum of the slow share over the last frames / spread). Applies to the p_sp22 state.
import sys
T=sys.argv[1]
def rep(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, a[:60], s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
a=s.index("    float ang = 0.0;\n    float seenS = 1.0;\n    float morphS = 1.0;\n    for (int i = 0; i <= ${RIDE.slowBody.past}; i++) {")
b=s.index("    wayB = vec3(cos(ang), sin(ang),")
new='''    // How far the change from the streak to the body has gone: the slow share of the film summed over the last film frames, so it grows by a set step a frame at most and is whole after RIDE.slowBody.spread slow frames.
    float sumS = 0.0;
    for (int i = 0; i <= ${RIDE.slowBody.past}; i++) sumS += uPast[int(k0 + float(i) + 0.5)].w;
    float morphS = clamp(sumS / ${RIDE.slowBody.spread.toFixed(1)}, 0.0, 1.0);
    vec4 pj = uPast[int(k0 + 0.5)];
    vec3 w = (modelViewMatrix * vec4(pj.xyz, 0.0)).xyz;
    w /= max(length(w), 0.00001);
    upV /= max(length(upV), 0.00001);
    vec3 s3 = w + upV * (${RIDE.rise.toFixed(2)} + ${(RIDE.slowRise * 0.5).toFixed(3)} * pj.w);
    s3 -= eh * dot(s3, eh);
    vec3 b3 = w - eh * dot(w, eh);
    vec2 q2 = normalize((length(b3.xy) > 0.0001 ? normalize(b3.xy) : vec2(0.0, 1.0)) * smoothstep(0.1, 0.5, length(b3)) + vec2(0.0, ${RIDE.slowBody.rise.toFixed(2)}));
    vec2 sS = length(s3.xy) > 0.0001 ? normalize(s3.xy) : vec2(0.0, 1.0);
    float angS = atan(sS.y, sS.x + 0.00001);
    float dA = atan(q2.y, q2.x + 0.00001) - angS;
    dA -= floor(dA / 6.2832 + 0.5) * 6.2832;
    float ang = angS + dA * morphS;
    float seenS = min(1.0, length(s3));
'''
s=s[:a]+new+s[b:]
open(L,'w').write(s)
rep(T+'/src/table/pinfx.ts', [("past: 10, turn: 22,","past: 10, turn: 22, spread: 5,")])
print('p_sp23 applied to',T)
