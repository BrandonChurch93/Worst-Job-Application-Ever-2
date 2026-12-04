import sys, re, shutil
d = sys.argv[1]
def sub(path, old, new, count=1):
    s = open(path).read()
    n = s.count(old)
    assert n == count, (path, old[:60], n)
    open(path, 'w').write(s.replace(old, new))
shutil.copy('/tmp/wreck-r2/narrow/late.ts', d + '/late.ts')
st = d + '/stuff.ts'
sub(st, "blastK: { value: new THREE.Vector3(0, 1, 1e9) } }\n", "blastK: { value: new THREE.Vector3(0, 1, 1e9) },\n  // (The narrow clock line, late.ts: the two wounds born early, each as the frames of the file its parts are dated in and its lead now; 1 for each that is born early; the fight's own count now, -1 for none.)\n  lateA: { value: new THREE.Vector3(1e9, 1e9, 0) }, lateB: { value: new THREE.Vector3(1e9, 1e9, 0) }, lateN: { value: new THREE.Vector2(0, 0) }, count: { value: -1 } }\n")
sub(st, "const HOLE_VERTEX = /* glsl */ `\n", "// (The narrow clock line, late.ts.) The frames a thing dated `born` is ahead of the file's frame: 0 for everything but the two wounds born early.\nconst LATE_CLOCK = /* glsl */ `\nuniform vec3 uLateA;\nuniform vec3 uLateB;\nfloat wLead( float born ) {\n  return step( uLateA.x, born ) * step( born, uLateA.y ) * uLateA.z + step( uLateB.x, born ) * step( born, uLateB.y ) * uLateB.z;\n}\n`\nconst HOLE_VERTEX = /* glsl */ `\n")
for name in ['HOLE', 'MARK', 'PIECE']:
    sub(st, "const %s_FRAGMENT = /* glsl */ `\nuniform float uFrame;\n" % name, "const %s_FRAGMENT = /* glsl */ `\nuniform float uFrame;\n${LATE_CLOCK}" % name)
sub(st, "  float age = ( uFrame - vC.w ) / 60.0;\n", "  float age = ( uFrame + wLead( vC.w ) - vC.w ) / 60.0;\n")
sub(st, "  float age = ( uFrame - vLife.x ) / 60.0;\n", "  float age = ( uFrame + wLead( vLife.x ) - vLife.x ) / 60.0;\n", 2)
for key in ["uniforms: { uEye: { value: new THREE.Vector3(0, 0, 3000) }, uLift: { value: furrow ? 2.5 : 1 }, uFront: now.front, uDay: now.day, uFrame: now.frame,",
            "uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uMap: slabMap,",
            "uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uLava: now.lava, uCool: now.cool,"]:
    sub(st, key, key.replace("uFrame: now.frame,", "uFrame: now.frame, uLateA: now.lateA, uLateB: now.lateB,"))
sub(st, "uniform vec2 uDust;\nattribute vec4 aAt;\nattribute vec4 aLife;\n", "uniform vec2 uDust;\nuniform float uCount;\nuniform vec3 uLateA;\nuniform vec3 uLateB;\nuniform vec2 uLateN;\nattribute vec4 aAt;\nattribute vec4 aLife;\nattribute float aCount;\n")
sub(st, "  float age = ( uFrame - aLife.x ) / 60.0;\n", "  float age = ( uFrame - aLife.x ) / 60.0;\n  // (The narrow clock line, late.ts: a crater's dust is dated by the fight's own count, aCount, and ages by the counts played since; -1: by the file's frame.\n  // A wound born early, uLateN 1, brings no crater dust of its own.)\n  if ( aCount >= 0.0 && aLife.y < 0.5 && uCount >= 0.0 ) age = ( uCount - aCount ) / 60.0;\n  if ( aCount >= 0.0 && aLife.y < 0.5 && step( uLateA.x, aLife.x ) * step( aLife.x, uLateA.y ) * uLateN.x + step( uLateB.x, aLife.x ) * step( aLife.x, uLateB.y ) * uLateN.y > 0.5 ) age = -1.0;\n")
sub(st, "uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uBeam: now.beam, uDust: now.dust }, vertexShader: PUFF_VERTEX", "uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uBeam: now.beam, uDust: now.dust, uCount: now.count, uLateA: now.lateA, uLateB: now.lateB, uLateN: now.lateN }, vertexShader: PUFF_VERTEX")
sub(st, "export interface Puff { x: number; y: number; z: number; size: number; born: number; smoke: boolean; seed: number; far: number; wx: number; wy: number }", "// count: for a crater's dust, the fight's own count it is born on (late.ts); without it the puff ages by the file's frame.\nexport interface Puff { x: number; y: number; z: number; size: number; born: number; smoke: boolean; seed: number; far: number; wx: number; wy: number; count?: number }")
sub(st, "  g.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))\n", "  g.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))\n  g.setAttribute('aCount', new THREE.InstancedBufferAttribute(Float32Array.from(list, (p) => p.count ?? -1), 1))\n")
ix = d + '/index.ts'
sub(ix, "import { heaveRocks, heaveSlabs } from './heave'\n", "import { heaveRocks, heaveSlabs } from './heave'\nimport { craterDust, lateLead, lateNow, lateRest, lateSet } from './late'\n")
sub(ix, "born: o.born, smoke: false, seed: h(o.id, j, 325),", "born: o.born, smoke: false, ...craterDust(o, n), seed: h(o.id, j, 325),")
sub(ix, "Math.min(1, Math.max(0, (f - o.born) / WOUND.burnt.cool))", "Math.min(1, Math.max(0, (f + lateLead(o, f) - o.born) / WOUND.burnt.cool))")
sub(ix, "    now.frame.value = f\n", "    now.frame.value = f\n    // (The narrow clock line, late.ts: the craters' dust by the fight's own count, the two wounds born early by their lead.)\n    lateNow(f, now.lateA.value, now.lateB.value, now.lateN.value, now.count)\n")
sub(ix, "    // The picture's own lean, as every standing thing has it, taken out as far as a low lens stands things upright.\n", "    // (late.ts: while the pieces are posed, a wound born early and its rubble carry the frame the lead gives them.)\n    lateSet(f, rafts)\n    // The picture's own lean, as every standing thing has it, taken out as far as a low lens stands things upright.\n")
sub(ix, "        if (raft.slabs) raft.slabs.instanceMatrix.needsUpdate = true\n      }\n    })\n  }\n\n  return {\n", "        if (raft.slabs) raft.slabs.instanceMatrix.needsUpdate = true\n      }\n    })\n    lateRest()\n  }\n\n  return {\n")
li = d + '/lights.ts'
sub(li, "// Pure: a function of the film frame alone. No film frame, no light.\n", "// Pure: a function of the film frame alone. No film frame, no light. (But for the two wounds born early, late.ts: their light is born with them, by the fight's own count.)\n")
sub(li, "import { beamEnd, filledAt } from './furrow'\n", "import { beamEnd, filledAt } from './furrow'\nimport { lateLead } from './late'\n")
sub(li, "  for (const o of HOLES) {\n    const age = (frame - o.born) / fps\n", "  for (const o of HOLES) {\n    const age = (frame + lateLead(o, frame) - o.born) / fps\n")
print('applied to', d)
