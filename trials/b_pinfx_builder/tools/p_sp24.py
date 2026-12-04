# round 6, fourth try: the fire's way is the mean of its ways on the last `mean` film frames (a stateless low-pass: the fire lags the ball's turns and never swings round in one frame). Applies to the p_sp23 state.
import sys
T=sys.argv[1]
L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
a=s.index("    // How far the change from the streak to the body has gone:")
b=s.index("    wayB = vec3(cos(ang), sin(ang),")
new='''    // The fire's way is the mean of its ways on the last film frames, each found anew from the way the ball came then (uPast) and seen as the lens stands now: nothing is kept from frame to frame, and the fire lags the ball's turns instead of swinging round with them.
    // On each of those frames: how far the change from the streak to the body had gone (the slow share of the film summed over the frames before it, whole after RIDE.slowBody.spread slow frames), the streak's way (back along the way he came, a little up), the body's way (to the side he came from, upright where he comes at the lens), and the one turned toward the other by that share.
    upV /= max(length(upV), 0.00001);
    vec2 meanV = vec2(0.0);
    float morphS = 0.0;
    float seenS = 1.0;
    for (int m = 0; m < ${RIDE.slowBody.mean}; m++) {
      float km = k0 + float(m);
      float sumS = 0.0;
      for (int i = 0; i <= ${RIDE.slowBody.spread}; i++) sumS += uPast[int(km + float(i) + 0.5)].w;
      float mo = clamp(sumS / ${RIDE.slowBody.spread.toFixed(1)}, 0.0, 1.0);
      vec4 pj = uPast[int(km + 0.5)];
      vec3 w = (modelViewMatrix * vec4(pj.xyz, 0.0)).xyz;
      w /= max(length(w), 0.00001);
      vec3 s3 = w + upV * (${RIDE.rise.toFixed(2)} + ${(RIDE.slowRise * 0.5).toFixed(3)} * pj.w);
      s3 -= eh * dot(s3, eh);
      vec3 b3 = w - eh * dot(w, eh);
      vec2 q2 = normalize((length(b3.xy) > 0.0001 ? normalize(b3.xy) : vec2(0.0, 1.0)) * smoothstep(0.1, 0.5, length(b3)) + vec2(0.0, ${RIDE.slowBody.rise.toFixed(2)}));
      vec2 sS = length(s3.xy) > 0.0001 ? normalize(s3.xy) : vec2(0.0, 1.0);
      float angS = atan(sS.y, sS.x + 0.00001);
      float dA = atan(q2.y, q2.x + 0.00001) - angS;
      dA -= floor(dA / 6.2832 + 0.5) * 6.2832;
      float am = angS + dA * mo;
      meanV += vec2(cos(am), sin(am));
      if (m == 0) {
        morphS = mo;
        seenS = min(1.0, length(s3));
      }
    }
    float ang = atan(meanV.y, meanV.x + 0.00001);
'''
s=s[:a]+new+s[b:]
old="It is found anew for each of the last film frames from the way the ball came then (uPast: that way, and how slow the film was), and turned from each to the next by no more than a set angle: nothing is kept from frame to frame, and the fire never swings round in one frame. "
assert s.count(old)==1
s=s.replace(old,"")
open(L,'w').write(s)
P=T+'/src/table/pinfx.ts'; c=open(P).read()
assert c.count("past: 10, turn: 22, spread: 5,")==1
open(P,'w').write(c.replace("past: 10, turn: 22, spread: 5,","past: 10, mean: 7, spread: 3,"))
print('p_sp24 applied to',T)
