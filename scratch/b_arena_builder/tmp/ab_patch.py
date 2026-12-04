import re,sys
p='src/arena/afterblast.ts'
s=open(p).read()
NEW=open('/tmp/ab_mid.txt').read()
a=s.index("// Where a place of the room (page px, px over the floor) lies in the film's picture at a frame")
b=s.index("export interface Puff")
s=s[:a]+NEW+s[b:]
def rep(old,new):
    global s
    assert old in s, old[:80]
    s=s.replace(old,new)
rep("""  off: 10, soft: 40, button: { round: 12, top: 17 }, ventOff: 44,""","""  off: 10, soft: 40, button: { round: 12, top: 17 }, figure: { half: 125, high: 340 }, ventOff: 44,""")
rep("""// the px it stands over the floor.""","""// the px it stands over the floor. `figure`: the box of the arrow's whole figure about the spot he stands on, page px to each
// side and px over the floor.""")
rep("""// The puffs over a scorch at `t` seconds after the blast's end, each as strong as `strong` (afterSmoke) and its place leave it.
export function puffsOf(s: Scorch, seed: number, t: number, strong: number, boxes: readonly Box[] | null, frame: number, each: (p: Puff) => void): void {
  if (strong <= 0 || !boxes) return""","""// The puffs over a scorch at `t` seconds after the blast's end, each as strong as `strong` (afterSmoke) leaves it, before the
// boxes it keeps off are asked (puffShare; the shader does that with the lens of the draw).
export function puffsOf(s: Scorch, seed: number, t: number, strong: number, each: (p: Puff) => void): void {
  if (strong <= 0) return""")
rep("""      const pic = seenAt(frame, p.x, p.y, p.z)
      const share = pic ? puffShare(boxes, pic.x, pic.y, 0.5 * p.size * pic.per) : 0
      p.thick = (vent.low ? AFTER.lowThick : AFTER.thick) * vent.strong * strong * shape * share""","""      p.thick = (vent.low ? AFTER.lowThick : AFTER.thick) * vent.strong * strong * shape""")
rep("""export interface AfterBlast { object: THREE.InstancedMesh; pose(s: Scorch | null, seed: number): void; dispose(): void }""","""// `fig`: where the arrow's figure stands (page px), or null; `upright`: how far what stands is stood upright for the lens.
export interface AfterBlast { object: THREE.InstancedMesh; pose(s: Scorch | null, seed: number, fig: { x: number; y: number } | null, upright: number): void; dispose(): void }""")
rep("""  const uniforms = { uTime: { value: 0 }, uRoom: { value: 0 } }""","""  const FAR = 1e7
  const uniforms = {
    uTime: { value: 0 }, uRoom: { value: 0 }, uCut: { value: 1 }, uOff: { value: AFTER.off }, uSoft: { value: AFTER.soft },
    uBox: { value: [new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1)] }
  }""")
rep("""      attribute vec3 aOwn;
      varying vec2 vUv;
      varying vec3 vOwn;
      void main() {""","""      attribute vec3 aOwn;
      uniform vec4 uBox[ 3 ];
      uniform float uCut, uOff, uSoft;
      varying vec2 vUv;
      varying vec3 vOwn;
      void main() {""")
rep("""        float size = length( ( at * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );
""","""        float size = length( ( at * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );
        // Off the button, its words and the arrow in this very picture (puffShare): px of a picture 1920 by 1080 from its
        // middle, up the picture. None of it within uOff px of a box, whole uSoft px further out.
        vec4 clip = projectionMatrix * mid;
        vec2 px = clip.xy / clip.w * vec2( 960.0, 540.0 );
        float round = 0.5 * size * projectionMatrix[ 1 ][ 1 ] * 540.0 / clip.w;
        float share = 1.0 - uCut;
        for ( int i = 0; i < 3; i ++ ) {
          vec2 d = max( max( uBox[ i ].xy - px, px - uBox[ i ].zw ), 0.0 );
          share = min( share, smoothstep( uOff, uOff + uSoft, length( d ) - round ) );
        }
        vOwn.x *= share;
""")
rep("""  const m4 = new THREE.Matrix4()
  return {
    object: smoke,
    pose(s: Scorch | null, seed: number): void {""","""  const m4 = new THREE.Matrix4()
  let figure: { x: number; y: number } | null = null, tip = 0
  // The boxes it keeps off, by the lens this very draw is made through.
  smoke.onBeforeRender = (_r, _s, camera): void => {
    m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(smoke.matrixWorld)
    const k = keepOff(m4, camera.projectionMatrix.elements[5]!, figure, tip)
    uniforms.uCut.value = k.cut ? 1 : 0
    uniforms.uBox.value.forEach((v, i) => {
      const b = k.boxes[i]
      if (b) v.set(b[0] - 960, 540 - b[3], b[2] - 960, 540 - b[1])
      else v.set(FAR, FAR, FAR + 1, FAR + 1)
    })
    stuff.uniformsNeedUpdate = true
  }
  const at = new THREE.Matrix4()
  return {
    object: smoke,
    pose(s: Scorch | null, seed: number, fig: { x: number; y: number } | null, upright: number): void {""")
rep("""        puffsOf(s, seed, t, strong, keepOff(frame), frame, (p) => {
          if (n >= most) return
          // Under a lens it stands at its height; on the flat page it leans up the screen as all that stands there does.
          if (lensOfFrame(frame)) m4.makeScale(p.size, p.size, p.size).setPosition(wx(p.x), wy(p.y), p.z)
          else m4.makeScale(p.size, p.size, p.size).setPosition(wx(p.x) + ARENA.leanX * p.z, wy(p.y) + ARENA.lean * p.z, Math.min(p.z, 40))
          smoke.setMatrixAt(n, m4)""","""        figure = fig
        tip = clamp01(upright)
        puffsOf(s, seed, t, strong, (p) => {
          if (n >= most) return
          const q = placeOf(p.x, p.y, p.z, tip)
          at.makeScale(p.size, p.size, p.size).setPosition(q[0], q[1], q[2])
          smoke.setMatrixAt(n, at)""")
rep("import { lensOfFrame, pictureAt } from './lava'\n","")
rep("import { arrowAt } from '../boss/film/path'\n","")
rep("import { arrowBox } from './lava/fire'\n","")
open(p,'w').write(s)
p='src/arena/finish.ts'
s=open(p).read()
rep("after.pose(burnt && job ? job.s : null, seed)","after.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)")
rep("export interface Finish { object: THREE.Group; pose(view: BossView, light?: (e: Emitter) => void, beam?: BeamDriver): void; dispose(): void }","export interface Finish { object: THREE.Group; pose(view: BossView, light?: (e: Emitter) => void, beam?: BeamDriver, upright?: number): void; dispose(): void }")
open(p,'w').write(s)
