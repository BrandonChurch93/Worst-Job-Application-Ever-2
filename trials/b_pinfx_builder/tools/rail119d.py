R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
c='src/table/pinfx.ts'
sub(c, "pieces: 30, clear: 0.1, long: 3.7, flow: 30, tall: 1.2, wide: [0.55, 0.22], spread: 0.5, fan: 0.55, near: 1.5, alone: 1,", "pieces: 44, clear: 0.05, long: 3.4, flow: 40, tall: 1.5, wide: [0.36, 0.17], spread: 0.46, fan: 0.5, near: 1.7, alone: 1, heart: [0.12, 0.26, 0.8, 1.7],")
sub(c, "rim: 2.6, wash: 0.3,", "rim: 2.6, wash: 0.24,")
f='src/table/real/lights/pinfx.ts'
sub(f, "    heat = mix(heat, clamp(own * mix(1.0, 0.42 + 0.85 * coreX * (1.0 - smoothstep(0.25, 0.7, y)), wire), 0.0, 1.0) * mix(uCool, ${RIDE.cool.toFixed(3)}, wire), calm);",
       "    // And it lies only in the heart of the fire: straight behind the ball, no wider than half the ball, and gone a ball and a half back. Out of the heart a tongue is orange with a yellow middle at its root.\n    float heartW = (1.0 - smoothstep(${RIDE.heart[0]!.toFixed(3)}, ${RIDE.heart[1]!.toFixed(3)}, aside)) * (1.0 - smoothstep(${RIDE.heart[2]!.toFixed(3)}, ${RIDE.heart[3]!.toFixed(3)}, backBy)) * smoothstep(0.15, 0.6, dens) * (0.35 + 1.1 * lick);\n    heat = mix(heat, clamp(max(own * mix(1.0, 0.5 + 0.45 * coreX * (1.0 - smoothstep(0.25, 0.7, y)), wire), wire * heartW * (0.55 + 0.5 * coreX)), 0.0, 1.0) * mix(uCool, ${RIDE.cool.toFixed(3)}, wire), calm);")
sub(f, "    a = ar + aw * (1.0 - ar);\n    rgb = mix(vec3(1.25, 0.4, 0.06), vec3(1.5, 0.95, 0.32), smoothstep(0.2, 0.9, rim)) * ar + vec3(1.35, 0.55, 0.12) * aw * (1.0 - ar);",
       "    // The light on the rim is a reflection: it is added to the glass and hides little of it. The light across the ball tints what is there.\n    a = ar * 0.35 + aw * (1.0 - ar * 0.35);\n    rgb = mix(vec3(1.2, 0.34, 0.04), vec3(1.5, 0.85, 0.25), smoothstep(0.2, 0.9, rim)) * ar + vec3(1.3, 0.45, 0.08) * aw;")
print('ok')
