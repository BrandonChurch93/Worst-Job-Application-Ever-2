R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:60], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "wires: 0, corona: 0,", "wires: 0, corona: 0, order: 899990,")
sub(C, "On the ride the glow laid along the wires is drawn", "The fire on the wire is drawn in a mesh of its own, late (`order`: after every part of the table and before the ball with the arrow), for the table's clear plastic is drawn late too: drawn before it, the fire would be veiled by every clear plate, in the plate's straight outline, whether the plate stands before the fire or behind it. On the ride the glow laid along the wires is drawn")
sub(L, "const made = new WeakMap<THREE.Object3D, Built>()\n", "const made = new WeakMap<THREE.Object3D, Built>()\n// The fire on the wire: the same pieces in a mesh drawn late (see RIDE.order).\nconst wired = new WeakMap<THREE.Object3D, Built>()\nconst MOST_WIRE = RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30\n")
sub(L, """  if (fires.length === 0) {
    if (b) b.mesh.visible = false
    return []
  }
  if (!b) b = build(group)
  const layers: number[][] = [[], [], [], []]
""", """  let w = wired.get(group)
  if (fires.length === 0) {
    if (b) b.mesh.visible = false
    if (w) w.mesh.visible = false
    return []
  }
  if (!b) b = build(group)
  // The layers from the fifth on are the fire on the wire, drawn late in a mesh of their own: its smoke, its tongues, its embers and the light on the wires.
  const layers: number[][] = [[], [], [], [], [], [], []]
""")
# route wire pieces to the late layers
s=open(R+L).read()
a="put(1, P[0] - (dy / fl) * side, P[1] + (dx / fl) * side, P[2] + (chance(key, 204) - 0.4) * 0.3 * BALL,"; assert s.count(a)==1; s=s.replace(a,a.replace("put(1,","put(5,"))
a="put(1, P[0] + rx * RIDE.hugAt * BALL,"; assert s.count(a)==1; s=s.replace(a,a.replace("put(1,","put(5,"))
a="put(2, P[0] + ox - dx * 0.45, P[1] + oy - dy * 0.45, P[2] - BALL / 2 + RIDE.shine[w]![1]!"; assert s.count(a)==1; s=s.replace(a,a.replace("put(2,","put(6,").replace("RIDE.shine[w]![1]!","RIDE.shine[pair]![1]!"))
a="for (let w = 0; w < RIDE.shine.length; w++) {"; assert s.count(a)==1; s=s.replace(a,"for (let pair = 0; pair < RIDE.shine.length; pair++) {")
a="const ox = (-dy / fl) * side * (RIDE.shine[w]![0]! - 1)\n            const oy = (dx / fl) * side * (RIDE.shine[w]![0]! - 1)"; assert s.count(a)==1; s=s.replace(a,a.replace("RIDE.shine[w]","RIDE.shine[pair]"))
a="chance(j * 4 + w * 2 + (side + 1) / 2, 241)"; assert s.count(a)==1; s=s.replace(a,"chance(j * 4 + pair * 2 + (side + 1) / 2, 241)")
a="put(2, P[0] + vx * age, P[1] + vy * age, P[2] + vz * age, vx * FIRE.emberLong + (B[0] - P[0]) * 0.3"; assert s.count(a)==1; s=s.replace(a,a.replace("put(2,","put(6,"))
a="put(0, P[0] - sy * side, P[1] + sx * side, P[2] + (0.5 + 1.1 * a01) * BALL, sx * RIDE.smokeLong"; assert s.count(a)==1; s=s.replace(a,a.replace("put(0,","put(4,"))
old=s[s.index("  // The order they are drawn in: smoke, then the tongues from the oldest"):s.index("  return pools\n}\n\n// What flies in the air at the plan's beats")]
new="""  // The order they are drawn in: smoke, then the tongues from the oldest, then the embers and the heat; and the same for the fire on the wire, which goes into its own mesh.
  const pick = (from: number, to: number): number[] => {
    const order: number[] = []
    for (let l = from; l < to; l++) {
      const list = layers[l]!
      const idx: number[] = []
      for (let i = 0; i < list.length; i += 2) idx.push(i)
      if (l === 1 || l === 5) idx.sort((p, q) => list[q + 1]! - list[p + 1]! || list[p]! - list[q]!)
      for (const i of idx) order.push(list[i]!)
    }
    return order
  }
  const order = pick(0, 4)
  const late = pick(4, 7).slice(0, MOST_WIRE)
  if (late.length > 0 && !w) w = build(group, MOST_WIRE, 'pinfx-fire-wire', RIDE.order, wired)
  const was = { at: b.at.slice(0, n * 3), axis: b.axis.slice(0, n * 3), p: b.p.slice(0, n * 4), q: b.q.slice(0, n * 4) }
  const stand = standOf(z, ctx, b.mat.uniforms.uHero!.value)
  for (const [m, list] of [[b, order], [w, late]] as [Built | undefined, number[]][]) {
    if (!m) continue
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!
      for (let c = 0; c < 3; c++) {
        m.at[i * 3 + c] = was.at[o * 3 + c]!
        m.axis[i * 3 + c] = was.axis[o * 3 + c]!
      }
      for (let c = 0; c < 4; c++) {
        m.p[i * 4 + c] = was.p[o * 4 + c]!
        m.q[i * 4 + c] = was.q[o * 4 + c]!
      }
    }
    for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (m.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
    m.geo.instanceCount = list.length
    m.mat.uniforms.uTime!.value = time
    m.mat.uniforms.uGuard!.value = guard ? 1 : 0
    m.mat.uniforms.uStand!.value = stand
    m.mat.uniforms.uCrowd!.value = crowd
    m.mat.uniforms.uRide!.value = rideNow
    if (m !== b) {
      m.mat.uniforms.uHero!.value.copy(b.mat.uniforms.uHero!.value)
      m.mat.uniforms.uWay!.value.copy(b.mat.uniforms.uWay!.value)
    }
    m.mesh.visible = list.length > 0
  }
"""
s=s.replace(old,new)
open(R+L,'w').write(s)
