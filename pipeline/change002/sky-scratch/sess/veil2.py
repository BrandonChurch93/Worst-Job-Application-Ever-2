import sys
tree=sys.argv[1]; share,ramp,walls=sys.argv[2],sys.argv[3],sys.argv[4]
p=tree+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep("import { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'\n", "import { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'\nimport { CAP_GLSL, capUniforms } from '../boss/film/cap'\n")
rep("how dark the cloud shadows that drift over the middle are;", "how dark the cloud shadows that drift over the middle are; face: in the film the Submit button keeps its own colour under the storm, so over its orange cap, read from the boss's own place of it in the picture, this share of the veil (its shade, its flash and its lights alike) is drawn; it comes back to the whole over this many px outward from the cap's edge, and the cap is taken with this share of the depth of its side walls;")
rep("bar: [0.5, 0.68], shaft: {", f"bar: [0.5, 0.68], face: [{share}, {ramp}, {walls}], shaft: {{")
rep("uEyeColour: { value: v3(BEYOND.pool.colour) }, uBar: { value: new THREE.Vector2(...v.bar) }\n", "uEyeColour: { value: v3(BEYOND.pool.colour) }, uBar: { value: new THREE.Vector2(...v.bar) },\n      uFace: { value: new THREE.Vector3(v.face[0], v.face[1], v.face[2]) }, ...capUniforms()\n")
rep("vertexShader: /* glsl */ `varying vec2 vAt; varying vec2 vPx; void main() { vAt = position.xy / vec2(960.0, 540.0); vPx = position.xy; gl_Position", "vertexShader: /* glsl */ `varying vec2 vAt; varying vec2 vPx; varying vec3 vW; void main() { vAt = position.xy / vec2(960.0, 540.0); vPx = position.xy; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position")
rep("uniform vec2 uRingAt; uniform vec3 uRing; uniform vec2 uWheelAt; uniform vec4 uWheel; uniform vec3 uEyeColour; uniform vec2 uBar;\n      varying vec2 vAt; varying vec2 vPx;\n", "uniform vec2 uRingAt; uniform vec3 uRing; uniform vec2 uWheelAt; uniform vec4 uWheel; uniform vec3 uEyeColour; uniform vec2 uBar;\n      uniform vec3 uFace; varying vec3 vW;\n      ${CAP_GLSL.uni}\n      varying vec2 vAt; varying vec2 vPx;\n")
rep("        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen), 1.0);\n", "        float face = uCapOn > 0.0 ? 1.0 - smoothstep(0.0, uFace.y, capSd(vW, 0.0, uCapDeep * uFace.z)) : 0.0;\n        gl_FragColor = vec4(mix(vec3(1.0), by, uSeen * mix(1.0, uFace.x, face)), 1.0);\n")
open(p,'w').write(s); print('veil2 applied',share,ramp,walls)
