# spiral round 4 (critic 12:45Z a-c, 12:17Z a-c): on a run the film shows slowly the fire is ONE body of flame in the picture's plane (kind 18), rooted along a third of the rim on the side he came from, hottest at the glass, thinning to one point. The tongues at the glass give way to it. usage: p_sp15.py TREE (files at sp14)
import sys,re
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
B='${RIDE.slowBody.%s.toFixed(%d)}'
# noise: two steps only
s=rep(s,"float fbm(vec2 p) {\n  float v = 0.5 * noise(p);\n","// Two steps of noise only: broad and soft, no fine grain.\nfloat soft(vec2 p) { return 0.72 * noise(p) + 0.28 * noise(TURN * p * 2.07 + 11.3); }\nfloat fbm(vec2 p) {\n  float v = 0.5 * noise(p);\n")
# varying
s=rep(s,"varying float vLong;\nvoid main() {\n  // How much the camera looks down","varying float vLong;\nvarying vec3 vBack;\nvoid main() {\n  // How much the camera looks down")
s=rep(s,"varying float vLong;\n${NOISE}\nvec3 ramp(","varying float vLong;\nvarying vec3 vBack;\n${NOISE}\nvec3 ramp(")
s=rep(s,"  vec3 backS = (modelViewMatrix * vec4(uBack, 1.0)).xyz - heroV;\n  backS -= eyeH * dot(backS, eyeH);\n",
"""  vec3 backS = (modelViewMatrix * vec4(uBack, 1.0)).xyz - heroV;
  float backAll = length(backS);
  backS -= eyeH * dot(backS, eyeH);
  // For the one body of the slow run: the way he came as the picture shows it, and how much of it the picture sees (0 when he comes straight at the lens).
  vBack = vec3(length(backS.xy) > 0.0001 ? normalize(backS.xy) : vec2(0.0, 1.0), length(backS) / max(backAll, 0.0001));
""")
s=rep(s,"  vec4 nearer = projectionMatrix * vec4(p + normalize(-p) * pull, 1.0);\n",
"""  // The one body of the slow run stands at the ball: it is tested a little nearer the lens only, so a rail that stands before the ball stays before the fire.
  pull = mix(pull, min(uBall * %s, 0.6 * max(-p.z - 1.0, 0.0)), step(17.5, aP.w));
  vec4 nearer = projectionMatrix * vec4(p + normalize(-p) * pull, 1.0);
""" % (B%('pull',2)))
frag = """  } else if (kind > 17.5) {
    // The fire of a run the film shows slowly: ONE body of flame in the picture's plane, measured in ball radii from the ball's middle. It is rooted along a third of the rim on the side he came from, hottest at the glass, and thins to one point; its far end curls upward, as a flame does, and sways. Broad soft licks climb it; no fine grain, no line inside it.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    // Where the picture sees little of the way he came (he comes at the lens) the flame stands up instead.
    vec2 bk = normalize(vBack.xy * smoothstep(0.1, 0.5, vBack.z) + vec2(0.0, RISE));
    vec2 sd = vec2(bk.y, -bk.x);
    float far = age;
    float u = dot(p, bk);
    float t = clamp((u - ROOT) / far, 0.0, 1.0);
    float curl = (CURL * sd.y + (soft(vec2(uTime * SWAYHZ + seed * 9.0, 3.1)) - 0.5) * SWAY) * t * t * far;
    float v = dot(p, sd) - curl;
    float w = WIDE * pow(1.0 - t, TAPER) * (1.0 + BREATH * (soft(vec2(uTime * SWAYHZ * 1.7 + seed * 5.0, 7.7)) - 0.5));
    float n1 = soft(vec2(v * LICKA + seed * 7.0, u * LICKB - uTime * FLOWA));
    float n2 = soft(vec2(v * LICKC + seed * 3.0 + 5.0, u * LICKD - uTime * FLOWB));
    float dens = 1.0 - abs(v) / max(w, 0.001) - (n1 - 0.45) * (TEARA + TEARB * t) - (n2 - 0.5) * TEARC * t;
    dens = min(dens, (u - ROOT) * 6.0 + 0.2);
    float beyond = length(p) - 1.0;
    // Pale yellow-white at the glass, orange in the body, dark red at the edge and toward the point.
    float pale = (1.0 - smoothstep(PALEA, PALEB * far * (0.6 + 0.8 * n1), beyond)) * smoothstep(0.3, 0.7, dens);
    float h = 0.05 + HEAT * smoothstep(0.0, 0.75, dens) * (1.0 - TIPRED * smoothstep(0.25, 1.0, t)) * (0.82 + 0.36 * n2) + (1.0 - HEAT) * pale;
    a = smoothstep(0.0, EDGE, dens) * (1.0 - smoothstep(0.88, 1.0, t)) * min(1.0, level);
    rgb = ramp(uClear, h) * a;
  } else if (kind > 16.5) {"""
names={'RISE':('rise',2),'ROOT':('root',2),'CURL':('curl',2),'SWAYHZ':('swayHz',2),'SWAY':('sway',2),'WIDE':('wide',2),'TAPER':('taper',2),'BREATH':('breath',2),'LICKA':('lick[0]!',2),'LICKB':('lick[1]!',2),'LICKC':('lick[2]!',2),'LICKD':('lick[3]!',2),'FLOWA':('flow[0]!',2),'FLOWB':('flow[1]!',2),'TEARA':('tear[0]!',2),'TEARB':('tear[1]!',2),'TEARC':('tear[2]!',2),'PALEA':('pale[0]!',3),'PALEB':('pale[1]!',3),'HEAT':('heat',2),'TIPRED':('tipRed',2),'EDGE':('edge',2)}
for k in sorted(names,key=len,reverse=True):
    frag=re.sub(r'\b'+k+r'\b',(B%names[k]).replace('\\','\\\\'),frag)
s=rep(s,"  } else if (kind > 16.5) {",frag)
# the tongues at the glass give way; the body comes
s=rep(s,"      for (let k = 0; k < RIDE.hug; k++) {\n",
"""      // On the slow run the tongues give way to one body of flame, centred on the ball and drawn in the picture's plane (kind 18): its length past its root in ball radii rides in the age's place.
      const bodyK = Math.min(1, Math.max(0, (slowRun - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))
      const tonguesK = 1 - Math.min(1, Math.max(0, (slowRun - RIDE.slowBody.gone[0]!) / (RIDE.slowBody.gone[1]! - RIDE.slowBody.gone[0]!)))
      if (bodyK > 0 && level * ride > 0) put(5, P[0], P[1], P[2], 0, 0, 0, RIDE.slowBody.size * BALL, RIDE.slowBody.long, 0.37, 18, level * ride * bodyK, 0, 0, 0)
      for (let k = 0; k < RIDE.hug; k++) {
        if (tonguesK <= 0) break
""")
old="span(RIDE.hugWide, chance(key, 215)) * BALL * (1 - 0.4 * Math.abs(place)) * (0.7 + 0.3 * grow) * Math.pow(paced, RIDE.slowWide), a01, chance(key, 216), 16, level * ride, 0, 0, -1)"
s=rep(s,old,old.replace("16, level * ride, 0, 0, -1)","16, level * ride * tonguesK, 0, 0, -1)"))
s=rep(s,"const MOST_WIRE = RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30","const MOST_WIRE = RIDE.pieces + RIDE.hug + 1 + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30")
s=rep(s,"+ RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 1 +","+ RIDE.pieces + RIDE.hug + 1 + RIDE.embers + RIDE.smoke + 1 +")
c=rep(c,"slowLean: 0.5,","slowLean: 0.5, slowBody: { from: [0.15, 0.5], gone: [0.3, 0.7], size: 1.75, long: 2.0, pull: 0.6, rise: 0.22, root: 0.45, curl: 0.5, swayHz: 2.2, sway: 0.5, wide: 0.9, taper: 0.85, breath: 0.25, lick: [1.2, 0.9, 2.4, 1.7], flow: [3.2, 4.6], tear: [0.22, 0.75, 0.3], pale: [0.02, 0.2], heat: 0.62, tipRed: 0.7, edge: 0.28 },")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
