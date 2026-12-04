import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
kv=dict(a.split('=') for a in sys.argv[2:])
page=kv.get('page','[0.617, 0.591, 0.558]'); box=kv.get('box','[12, 48]')
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
rep("mark: 64, lift: [1, 2], fade: [130, 70] }", "mark: 64, lift: [1, 2], fade: [130, 70], ink: { page: %s, box: %s } }" % (page, box))
rep("import { toWorld } from '../stage/camera'\n", "import { toWorld } from '../stage/camera'\nimport { WORDS } from './wounds/arrow'\n")
rep("function shaftStuff(tex: THREE.Texture): THREE.ShaderMaterial {\n  return new THREE.ShaderMaterial({\n    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,\n",
    "function shaftStuff(tex: THREE.Texture, ink = false): THREE.ShaderMaterial {\n  return new THREE.ShaderMaterial({\n    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide,\n    ...(ink ? { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } : { blending: THREE.AdditiveBlending }),\n")
rep("uFace: { value: new THREE.Vector2(1, 1) } },", "uFace: { value: new THREE.Vector2(1, 1) }, uInk: { value: ink ? 1 : 0 }, uWords: { value: new THREE.Vector4() }, uWordsSoft: { value: new THREE.Vector2() }, uPage: { value: new THREE.Vector3(1, 1, 1) } },")
rep("uniform vec2 uArrow; varying float vU; varying float vT; varying vec3 vAt;\n      void main() {\n        vec3 sight = vAt - uEye;",
    "uniform vec2 uArrow; uniform float uInk; uniform vec4 uWords; uniform vec2 uWordsSoft; uniform vec3 uPage; varying float vU; varying float vT; varying vec3 vAt;\n      void main() {\n        vec3 sight = vAt - uEye;")
rep("        gl_FragColor = vec4(uColour * uK * a * mix(1.0, uFace.x, face), 1.0);",
    "        vec2 onPage = uEye.xy + sight.xy * (-uEye.z / (abs(sight.z) > 0.0001 ? sight.z : -0.0001));\n        float words = down > 0.0 ? 1.0 - smoothstep(uWordsSoft.x, uWordsSoft.x + uWordsSoft.y, length(max(abs(onPage - uWords.xy) - uWords.zw, 0.0))) : 0.0;\n        vec3 light = uColour * uK * a * mix(1.0, uFace.x, face);\n        gl_FragColor = vec4(uInk > 0.5 ? light * words / uPage : light * (1.0 - words), 1.0);")
rep("coneMat = shaftStuff(tex)\n", "coneMat = shaftStuff(tex), coneInkMat = shaftStuff(tex, true)\n  coneInkMat.uniforms = { ...coneMat.uniforms, uInk: { value: 1 } }\n  coneMat.uniforms.uWords!.value.set(WORDS.x - PAGE.w / 2, PAGE.h / 2 - WORDS.y, WORDS.half[0], WORDS.half[1])\n  coneMat.uniforms.uWordsSoft!.value.set(BEYOND.cone.ink.box[0], BEYOND.cone.ink.box[1])\n  coneMat.uniforms.uPage!.value.set(...BEYOND.cone.ink.page)\n")
rep("  cone.renderOrder = cone.userData.order = 31\n", "  cone.renderOrder = cone.userData.order = 31\n  const coneInk = new THREE.Mesh(coneLine.geo, coneInkMat)\n  coneInk.frustumCulled = false\n  coneInk.renderOrder = coneInk.userData.order = 31.05\n  coneInk.visible = false\n")
rep("coneBefore, cone, coneAfter, lit,", "coneBefore, cone, coneInk, coneAfter, lit,")
rep("    cone.visible = shaft * faded > 0.004 && way !== 'off'\n", "    cone.visible = shaft * faded > 0.004 && way !== 'off'\n    coneInk.visible = cone.visible && way === 'I'\n    coneMat.uniforms.uWordsSoft!.value.set(coneInk.visible ? BEYOND.cone.ink.box[0] : -1e6, BEYOND.cone.ink.box[1])\n")
rep("if (cone.visible && way === 'A') {", "if (cone.visible && (way === 'A' || way === 'I')) {")
rep("boltStuffs.deep, coneMat, flareMat,", "boltStuffs.deep, coneMat, coneInkMat, flareMat,")
open(p,'w').write(s); print('conInk applied')
