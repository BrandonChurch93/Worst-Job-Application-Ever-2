import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# The puff third form (the critic 9:22 AM MT Dec 4: lifted on 367, the dark middle not seen): flatter and on the floor, no rise; the DARK MIDDLE is
# the whole puff's (by how far a piece's corner lies from the place of the blow), not each piece's.
rep("const PUFF = { low: 0.5, core: [0.2, 0.17, 0.14] }","const PUFF = { low: 0.34, core: [0.05, 0.045, 0.04], rim: [0.4, 0.35, 0.29] }")
rep("p = vec3(cos(turn) * far, sin(turn) * far * 0.4 - 10.0, ${PUFF.low.toFixed(2)} * size + 10.0 * aSeed.y * t);","p = vec3(cos(turn) * far, sin(turn) * far * 0.4 - 4.0, ${PUFF.low.toFixed(2)} * size * 0.8);\n    vMid = length(vec2(p.x + position.x * size, p.y * 2.5)) / 96.0;")
rep("varying float vFast;\nvoid main() {\n  float d = length(vUv);","varying float vFast;\nvarying float vMid;\nvoid main() {\n  float d = length(vUv);")
rep("  vFast = aSeed.z;\n","  vFast = aSeed.z;\n  vMid = 9.0;\n")
rep("  float core = lone * (1.0 - smoothstep(0.1, 0.75, d));","  float core = lone * (1.0 - smoothstep(0.3, 0.95, vMid));")
rep("mix(vec3(0.62, 0.55, 0.46), vec3(${PUFF.core.map((c) => c.toFixed(2)).join(', ')}), core) * a, min(1.0, mix(0.6, 1.0, core) * a))","mix(vec3(${PUFF.rim.map((c) => c.toFixed(2)).join(', ')}), vec3(${PUFF.core.map((c) => c.toFixed(3)).join(', ')}), core) * a, min(1.0, mix(0.55, 1.0, core) * a))")
rep("varying float vFast;\nvoid main() {\n  float t = uAge / 60.0;","varying float vFast;\nvarying float vMid;\nvoid main() {\n  float t = uAge / 60.0;")
open(p,'w').write(s)
