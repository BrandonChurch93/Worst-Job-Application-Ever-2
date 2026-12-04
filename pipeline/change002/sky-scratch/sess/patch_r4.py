p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("blow: { wide: 2500, frames: 40, band: 420, push: 0.45, sky: [0.012, 0.02, 0.045], rim: [1.3, 1.7, 2.6], glow: 0.07, tear: [4, 0.55, 2.2] }",
    "blow: { wide: 560, frames: 40, band: 170, push: 0.45, sky: [0.012, 0.02, 0.045], rim: [1.3, 1.7, 2.6], glow: 0.07, tear: [22, 0.55, 2.2], far: [10, 0.16, 0.55] }")
rep("          float dang = acos(clamp(dot(d, vec3(uTearDir, 0.0)), -1.0, 1.0));",
    "          col += uBlowRim * uBlow.z * ${BEYOND.blow.far[2].toFixed(2)} * pow(max(dot(normalize(d.xy + vec2(0.00001)), uTearDir), 0.0), ${BEYOND.blow.far[0].toFixed(1)}) * exp(-h / ${BEYOND.blow.far[1].toFixed(2)}) * (0.7 * (1.0 - c) + edge);\n          float dang = acos(clamp(dot(d, vec3(uTearDir, 0.0)), -1.0, 1.0));")
open(p,'w').write(s)
