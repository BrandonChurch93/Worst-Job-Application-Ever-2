# spiral round 4, third part: the one body is torn by broad licks that run to its point, has a soft edge and broad bands of heat; the tongues give way to it within two frames; under the ball the fire's true light is lowered on the slow run (critic 13:07Z). usage: p_sp17.py TREE (files at p_sp16)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
B=lambda k,d=2:'${RIDE.slowBody.%s.toFixed(%d)}'%(k,d)
i=s.index("    float curl = (${RIDE.slowBody.curl"); assert s.count("    float curl = (${RIDE.slowBody.curl")==1; j=s.index("    rgb = ramp(uClear, h) * a;\n  } else if (kind > 16.5) {")
new=f"""    // Its middle line curls upward toward the point, sways, and a slow wave runs along it.
    float curl = ({B('curl')} * sd.y + (soft(vec2(uTime * {B('swayHz')} + seed * 9.0, 3.1)) - 0.5) * {B('sway')}) * t * t * far + (soft(vec2(u * {B('wave[0]!')} - uTime * {B('wave[1]!')}, seed * 13.0)) - 0.5) * {B('wave[2]!')} * t;
    float v = dot(p, sd) - curl;
    float w = {B('wide')} * pow(1.0 - t, {B('taper')}) * (1.0 + {B('breath')} * (soft(vec2(uTime * {B('swayHz')} * 1.7 + seed * 5.0, 7.7)) - 0.5));
    float vw = v / max(w, 0.001);
    // Broad licks eat into its sides and run to the point; each side has its own.
    float n1 = soft(vec2(sign(v) * 3.7 + v * {B('lick[0]!')} + seed * 7.0, u * {B('lick[1]!')} - uTime * {B('flow[0]!')}));
    float n2 = soft(vec2(v * {B('lick[2]!')} + seed * 3.0 + 5.0, u * {B('lick[3]!')} - uTime * {B('flow[1]!')}));
    float dens = 1.0 - abs(vw) - (n1 - 0.42) * ({B('tear[0]!')} + {B('tear[1]!')} * t) - (n2 - 0.5) * {B('tear[2]!')} * (0.3 + 0.7 * t);
    dens = min(dens, (u - {B('root')}) * 6.0 + 0.2);
    float beyond = length(p) - 1.0;
    // Broad soft bands of heat run along it, three to five across its width.
    float band = soft(vec2(vw * {B('band[0]!')} + seed * 17.0, u * {B('band[1]!')} - uTime * {B('band[2]!')}));
    // Pale yellow-white at the glass, orange in the body, dark red at the edge and toward the point.
    float pale = (1.0 - smoothstep({B('pale[0]!',3)}, {B('pale[1]!',3)} * far * (0.5 + 1.0 * band), beyond)) * smoothstep(0.35, 0.8, dens);
    float h = 0.05 + {B('heat')} * smoothstep(0.0, 0.8, dens) * (1.0 - {B('tipRed')} * smoothstep(0.2, 1.0, t)) * (1.0 + {B('band[3]!')} * (band - 0.5)) + (1.0 - {B('heat')}) * pale;
    a = smoothstep(0.0, {B('edge')}, dens) * (1.0 - smoothstep(0.85, 1.0, t)) * min(1.0, level);
"""
s=s[:i]+new+s[j:]
old="    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet) * (1 + (RIDE.light - 1) * ride) * (1 - (1 - CALM.lamp[0]!) * near)\n"
s=rep(s,old,"""    // On the slow run the lens is close over the floor under the ball: there the fire's true light is lower, so the floor lamps under him stay the brightest things on the floor.
    const slowLit = ball === 0 ? 1 - (1 - RIDE.slowBody.light) * Math.min(1, Math.max(0, (Math.min(1, 2 * (1 - rate)) - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!))) : 1
"""+old.replace("* (1 - (1 - CALM.lamp[0]!) * near)\n","* (1 - (1 - CALM.lamp[0]!) * near) * slowLit\n"))
c=rep(c,"slowBody: { smoke: [0.3, 0.45], wash: 0.22, from: [0.15, 0.5], gone: [0.3, 0.7],","slowBody: { light: 0.5, wave: [1.2, 2.6, 0.5], band: [2.2, 0.6, 3.0, 0.6], smoke: [0.3, 0.45], wash: 0.4, from: [0.1, 0.3], gone: [0.1, 0.3],")
c=rep(c,"taper: 0.85, breath: 0.25, lick: [1.2, 0.9, 2.4, 1.7], flow: [3.2, 4.6], tear: [0.22, 0.75, 0.3], pale: [0.02, 0.2], heat: 0.62, tipRed: 0.7, edge: 0.28 }","taper: 1.1, breath: 0.25, lick: [0.5, 1.5, 2.6, 2.4], flow: [3.2, 4.6], tear: [0.4, 0.8, 0.4], pale: [0.02, 0.25], heat: 0.62, tipRed: 0.7, edge: 0.5 }")
c=rep(c,"size: 1.75, long: 2.0,","size: 1.9, long: 2.3,")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
