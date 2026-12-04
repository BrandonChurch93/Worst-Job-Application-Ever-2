# stand, critic 11:59Z ask b: an ember at the stand is drawn from ONE sample of the frame (the view of the frame's first sample is held for it), so the film's blur does not comb it. usage: p177l.py TREE
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"uniform float uEmber;\n","uniform float uEmber;\nuniform mat4 uHeld;\n")
s=rep(s,"  vec4 c = modelViewMatrix * vec4(aAt, 1.0);\n  vec3 toEye = normalize(-c.xyz);\n",
"""  // An ember at the stand is drawn from one sample of the film frame: it stands where the frame's first sample saw it (uHeld, that sample's view), so a lens that pans with the ball does not draw it as a row of copies. Its light and its place among the things of the table are still each sample's own.
  float heldE = step(1.5, aP.w) * step(aP.w, 2.5) * max(uStand, step(0.5, aQ.w));
  mat4 seenBy = modelViewMatrix;
  if (heldE > 0.0) {
    mat4 was = uHeld * modelMatrix;
    seenBy = mat4(mix(modelViewMatrix[0], was[0], heldE), mix(modelViewMatrix[1], was[1], heldE), mix(modelViewMatrix[2], was[2], heldE), mix(modelViewMatrix[3], was[3], heldE));
  }
  vec4 c = seenBy * vec4(aAt, 1.0);
  vec3 toEye = normalize(-c.xyz);
""")
s=rep(s,"  vec3 ax = (modelViewMatrix * vec4(aAxis, 0.0)).xyz;\n","  vec3 ax = (seenBy * vec4(aAxis, 0.0)).xyz;\n")
s=rep(s,"uniforms: { uFrame: { value: 0 }, uTime: { value: 0 },","uniforms: { uHeld: { value: new THREE.Matrix4() }, uFrame: { value: 0 }, uTime: { value: 0 },")
s=rep(s,"interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }",
"interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial; held: { last: number; drawn: boolean; fresh: boolean } }")
s=rep(s,"  const b: Built = { mesh, geo, at, axis, p, q, mat }\n",
"""  const b: Built = { mesh, geo, at, axis, p, q, mat, held: { last: -1, drawn: false, fresh: true } }
  // The view of a film frame's first sample is kept for the embers of the stand (uHeld).
  mesh.onBeforeRender = (_r, _s, camera, _g, material) => {
    if (material !== mat || !(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return
    if (b.held.fresh) mat.uniforms.uHeld!.value.copy(camera.matrixWorldInverse)
    b.held.fresh = false
    b.held.drawn = true
  }
""")
s=rep(s,"// The zone a place is drawn in: its own when that is a tier, otherwise the nearest tier.\n",
"""// Told the time of every sample a mesh is put at: marks where a new film frame begins, so the view of its first sample is kept (uHeld). A film frame is put at its own time and then at each sample's, with nothing drawn between the first two; a time that stands still, goes back or jumps by more than a sample's step (HELD_STEP seconds) is a new picture too.
const HELD_STEP = 1 / 200
function hold(b: Built, time: number): void {
  const d = time - b.held.last
  if (!b.held.drawn || d <= 0 || d > HELD_STEP) b.held.fresh = true
  b.held.drawn = false
  b.held.last = time
}

// The zone a place is drawn in: its own when that is a tier, otherwise the nearest tier.
""")
s=rep(s,"    m.mat.uniforms.uTime!.value = time\n    m.mat.uniforms.uGuard!.value = guard ? 1 : 0\n","    m.mat.uniforms.uTime!.value = time\n    hold(m, time)\n    m.mat.uniforms.uGuard!.value = guard ? 1 : 0\n")
s=rep(s,"  b.mat.uniforms.uTime!.value = time\n  b.mat.uniforms.uDark!.value = dark\n  b.mesh.visible = n > 0\n","  b.mat.uniforms.uTime!.value = time\n  hold(b, time)\n  b.mat.uniforms.uDark!.value = dark\n  b.mesh.visible = n > 0\n")
open(L,'w').write(s); print('patched',T)
