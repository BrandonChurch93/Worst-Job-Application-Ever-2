p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:80])
    s=s.replace(a,b)
rep('''export const hqLitAt = (k: number): number => {
  const first = frameOf('windowFirst')''','''export const hqLitAt = (k: number): number => {
  // The take's own name for the step, where it has one: `window.1` (the lobby) to `window.6` (the roof).
  if (has(`window.${k + 1}`)) return frameOf(`window.${k + 1}`)
  const first = frameOf('windowFirst')''')
rep("// THE JACKPOT (shot 5.5). HQ lights in six steps, as the light kit counts them, evenly from `windowFirst` to `windowsRoof`:","// THE JACKPOT (shot 5.5). HQ lights in six steps, on the take's names `window.1` to `window.6`, or, where the take has not got them, as the light kit\n// counts them, evenly from `windowFirst` to `windowsRoof`:")
i=s.index("// ---------------------------------------------------------------------------------------------------------------------------------------------------\n// GOLD LIGHT")
s=s[:i]+'''// ---------------------------------------------------------------------------------------------------------------------------------------------------
// COINS THAT GO WITH HIM

// A flock of coins that goes where he goes: `count` of them; each falls back along his way from `lag[0]` to `lag[1]` balls behind his middle and
// then comes again from the front of the flock, once in `round` frames; `wide`: how far to the sides of his way they lie, in balls; `under`: how far
// under his middle the flock rides, in balls; `ramp`: the frames over which the flock comes in.
const STREAM = { count: 46, lag: [0.25, 5], round: 38, wide: 1.1, under: 0.4, ramp: 4 }
// The flock's shape on the list: at his middle, with his way and the frame it tumbles by.
const flock = (out: DrawList, id: string, n: number, ball: Place, was: Place, level: number, f: { count: number; lag: readonly number[]; round: number; wide: number; under: number }): void => {
  if (level <= 0) return
  const dx = ball.x - was.x, dy = ball.y - was.y, dz = ball.z - was.z
  const len = Math.hypot(dx, dy, dz)
  const at = { x: ball.x, y: ball.y, z: ball.z + 0.5 }
  // Standing still he has no way: the flock then lies down the table from him.
  const way = len > 1e-4 ? [dx / len, dy / len, dz / len] : [0, 1, 0]
  out.push(mark(`flock.${id}`, at, [n, way[0]!, way[1]!, way[2]!, clamp01(level), f.count, f.lag[0]!, f.lag[1]!, f.round, f.wide, f.under, floorAt(ball.y) - at.z, capOf(f.count)]))
}
/** THE STREAM OF COINS HE RIDES (shot 5.5, after the roof's burst): from `windowsRoof`, when the burst throws him out of the roof, to `shot5.6`, the
 *  pipe's mouth, coins go with him: under and behind him, none between the lens and him. Call it on every frame; outside those frames it draws
 *  nothing. `n`: the scene's frame; `ball`: his place on it (his foot, as the take gives it); `was`: his place on the frame before. */
export function streamCoins(out: DrawList, a: { n: number; ball: Place; was: Place }): void {
  if (!has('windowsRoof')) return
  const from = frameOf('windowsRoof')
  const end = has('shot5.6') ? frameOf('shot5.6') : Infinity
  if (a.n < from || a.n >= end) return
  flock(out, 'stream', a.n, a.ball, a.was, (a.n - from + 1) / STREAM.ramp, STREAM)
}

'''+s[i:]
# the flock's body and pose
rep("// The gold flood: the light on the floor running out",'''const A3 = new THREE.Vector3()
const B3 = new THREE.Vector3()
const D3 = new THREE.Vector3()
const UP3 = new THREE.Vector3(0, 0, 1)
const SIDE3 = new THREE.Vector3(1, 0, 0)
function poseFlock(o: THREE.Object3D, s: Shape): void {
  const mesh = o as THREE.InstancedMesh
  const v = s.v ?? []
  const n = v[0] ?? 0
  const level = v[4] ?? 0
  const count = Math.round(v[5] ?? 0)
  const lag0 = v[6] ?? 0, lag1 = v[7] ?? 1
  const round = Math.max(1, v[8] ?? 30)
  const wide = v[9] ?? 0
  const under = v[10] ?? 0
  const floor = (v[11] ?? -1e6) * BALL
  // He is at this shape's own place: nothing of it is drawn over his ball.
  ;(mesh.userData.hero as { value: THREE.Vector4 }).value.set(0, 0, 0, BALL / 2)
  // His way in the shape's own room (the page's y runs the other way), and two ways across it.
  D3.set(v[1] ?? 0, -(v[2] ?? 1), v[3] ?? 0).normalize()
  A3.crossVectors(D3, Math.abs(D3.z) > 0.95 ? SIDE3 : UP3).normalize()
  B3.crossVectors(D3, A3).normalize()
  const cap = mesh.instanceMatrix.count
  let made = 0
  for (let i = 0; i < count && made < cap; i++) {
    if (i >= count * level) break
    const r = (k: number): number => rnd(7001 + k * 101, i)
    const u = (r(1) + (n / round) * (0.6 + 0.8 * r(2))) % 1
    const lag = mix(lag0, lag1, u) * BALL
    const turn = r(3) * Math.PI * 2 + n * 0.07 * (r(4) - 0.5)
    const out = wide * Math.sqrt(r(5)) * (0.45 + 0.55 * u) * BALL
    // It comes in small at the front of the flock and goes out small at its tail.
    const k = Math.min(1, u / 0.1, (1 - u) / 0.22)
    if (k <= 0) continue
    P.copy(D3).multiplyScalar(-lag).addScaledVector(A3, Math.cos(turn) * out).addScaledVector(B3, Math.sin(turn) * out)
    P.z = Math.max(P.z - under * BALL, floor + COIN.r * BALL)
    E.set(n * 0.42 * (0.6 + r(6)), n * 0.3 * r(7), r(8) * Math.PI * 2)
    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(k, k, k)))
  }
  mesh.count = made
  mesh.instanceMatrix.needsUpdate = true
}

// The gold flood: the light on the floor running out''')
rep("    if (kind === 'coins') return `coins:${s.v?.[13] ?? COIN.most}`\n","    if (kind === 'coins') return `coins:${s.v?.[13] ?? COIN.most}`\n    if (kind === 'flock') return `coins:${s.v?.[12] ?? COIN.most}`\n")
rep("    return kind === 'coins' ? coinsObject(s.v?.[13] ?? COIN.most) :","    return kind === 'coins' ? coinsObject(s.v?.[13] ?? COIN.most) : kind === 'flock' ? coinsObject(s.v?.[12] ?? COIN.most) :")
rep("    if (kind === 'coins') poseCoins(o, s)\n","    if (kind === 'coins') poseCoins(o, s)\n    else if (kind === 'flock') poseFlock(o, s)\n")
open(p,'w').write(s)
