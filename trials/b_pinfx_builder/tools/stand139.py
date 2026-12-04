R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "wispWide: [0.16, 0.34], wispSide: [0.2, 1.4], wispUp: [0.75, 1.35], warm: [10, 0.7, 0.3, 1.3], warmColour: [1, 0.42, 0.1], lace: 0 }",
       "wispWide: [0.14, 0.3], wispSide: [-0.05, 0.6], wispUp: [0.7, 1.05], wispLong: [0.7, 1.2], wispLean: 0.7, wispTone: [0.66, 0.52, 0.45], warm: [10, 0.7, 0.3, 1.3], warmColour: [1, 0.42, 0.1], wash: 0.14, washBack: 0.3, lace: 0 }")
sub(C, "The cinders in the cracks of a scorch glow at `lace` of themselves there (0: not at all), for close to the lens they are a net of gold lines on the floor.\n",
       "The cinders in the cracks of a scorch glow at `lace` of themselves there (0: not at all), for close to the lens they are a net of gold lines on the floor. Each thread of the smoke is `wispLong` balls long (at birth and death), leans `wispLean` to the right as it rises, is drawn over the tips of the tongues and is dark and warm there (`wispTone` of the smoke's own colours): smoke lit by its fire, dark where it crosses a flame. And the fire's light lies on the glass on the fire's side, the upper side: a warm light that falls off across the ball from the top and is gone at its foot, `wash` strong at the most, drawn `washBack` balls behind the ball's middle, so the arrow stands before it and nothing of it lies on the arrow's face.\n")
sub(L, "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + CALM.rim", "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 5 + CALM.rim")
# smoke tone at the stand
sub(L, " * mix(1.0, 2.2, lean) * a;\n  } else if (kind < 1.5) {",
       " * mix(1.0, 2.2, lean) * a;\n    // At the stand the smoke is lit by its fire: dark and warm.\n    rgb *= mix(vec3(1.0), vec3(${CALM.wispTone.map((v) => v.toFixed(3)).join(', ')}), uStand * (1.0 - fat) * (1.0 - soot) * (1.0 - lean));\n  } else if (kind < 1.5) {")
# the fire side at the stand is the upper side
sub(L, "    vec3 fd = normalize(mix(vec3(0.0, -1.0, 0.0), -ws / max(sn, 0.0001), smoothstep(0.15, 0.4, sn)));",
       "    // At the stand the fire stands on the upper rim: the light comes from above.\n    vec3 fd = normalize(mix(vec3(0.0, uStand > 0.5 ? 1.0 : -1.0, 0.0), -ws / max(sn, 0.0001), smoothstep(0.15, 0.4, sn) * (uStand > 0.5 ? 0.0 : 1.0)));")
old = """        const up = span(CALM.wispUp, a01) * BALL
        const long = (1.1 + 0.7 * a01) * BALL
        put(0, path[0]! + ux * up + rx * side * BALL, path[1]! + uy * up + ry * side * BALL, path[2]! + uz * up + rz * side * BALL, (ux * 0.5 + rx) * long * 0.9, (uy * 0.5 + ry) * long * 0.9, (uz * 0.5 + rz) * long * 0.9, span(CALM.wispWide, a01) * BALL, 0.16 + 0.6 * a01, chance(key, 263), 0, level, 0, CALM.wispDark * held)
      }
"""
new = """        const up = span(CALM.wispUp, a01) * BALL
        const long = span(CALM.wispLong, a01) * BALL
        put(3, path[0]! + ux * up + rx * side * BALL, path[1]! + uy * up + ry * side * BALL, path[2]! + uz * up + rz * side * BALL, (ux + rx * CALM.wispLean) * long, (uy + ry * CALM.wispLean) * long, (uz + rz * CALM.wispLean) * long, span(CALM.wispWide, a01) * BALL, 0.16 + 0.6 * a01, chance(key, 263), 0, level, 0, CALM.wispDark * held)
      }
      // The fire's light on the glass, from above: behind the arrow, so nothing of it lies on the arrow's face.
      if (CALM.wash > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 1, 0.66 * BALL, CALM.wash, 0.47, 15, level * held, 0, 0, -CALM.washBack * BALL)
"""
sub(L, old, new)
