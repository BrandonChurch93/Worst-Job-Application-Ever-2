# 177s: a scorch seen from close by (the lens low over the floor after the stand) lies thin on the floor: its darkness and its spatters go down with how large a ball would stand in the frame at that place. Applies to 177r.
import sys
T=sys.argv[1]
def rep(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, a[:70], s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
rep(T+'/src/table/real/lights/pinfx.ts', [
("uniform vec3 uHero;\nvarying vec2 vUv;\nvarying vec4 vP;\nvarying vec4 vQ;\nvarying vec3 vView;\nvarying vec3 vHero;\nvoid main() {\n  // A burnt roof (kind 4) lies square",
 "uniform vec3 uHero;\nuniform float uBall;\nvarying vec2 vUv;\nvarying vec4 vP;\nvarying vec4 vQ;\nvarying vec3 vView;\nvarying vec3 vHero;\nvarying float vNear;\nvoid main() {\n  // A burnt roof (kind 4) lies square"),
("  vView = seen.xyz;\n  vHero = (modelViewMatrix * vec4(uHero, 1.0)).xyz;\n  gl_Position = projectionMatrix * seen;\n}`\n\nconst FLOOR_FRAG",
 "  vView = seen.xyz;\n  vHero = (modelViewMatrix * vec4(uHero, 1.0)).xyz;\n  // How large a ball would stand in the frame at this place, as a share of the frame's height: the measure of how close the lens is.\n  vNear = 0.5 * uBall * projectionMatrix[1][1] / max(-seen.z, 1.0);\n  gl_Position = projectionMatrix * seen;\n}`\n\nconst FLOOR_FRAG"),
("varying vec3 vView;\nvarying vec3 vHero;\n${NOISE}\nvoid main() {\n  float r = length(vUv);\n  float seed = vP.z;",
 "varying vec3 vView;\nvarying vec3 vHero;\nvarying float vNear;\n${NOISE}\nvoid main() {\n  float r = length(vUv);\n  float seed = vP.z;"),
("    a = clamp(max(soot, spat * 0.8), 0.0, 1.0) * vQ.x * (1.0 - smoothstep(0.9, 1.0, r));",
 "    // Seen from close by, a scorch is a thin stain that lies flat: soft at its edge, no spatters, the floor and its lamps seen through it.\n    float close = smoothstep(${SCORCH.near[0]!.toFixed(2)}, ${SCORCH.near[1]!.toFixed(2)}, vNear);\n    soot = mix(soot, (1.0 - smoothstep(edge * 0.1, edge * 1.15, r + (grain - 0.5) * 0.3)) * (0.55 + 0.45 * grain), close);\n    a = clamp(max(soot, spat * 0.8 * (1.0 - close)), 0.0, 1.0) * vQ.x * (1.0 - smoothstep(0.9, 1.0, r)) * mix(1.0, ${SCORCH.near[2]!.toFixed(2)}, close);"),
])
rep(T+'/src/table/pinfx.ts', [("export const SCORCH = { scorch: [1.5, 2.3], dark: 0.82,", "export const SCORCH = { near: [0.1, 0.18, 0.14], scorch: [1.5, 2.3], dark: 0.82,")])
print('p177s applied to',T)
