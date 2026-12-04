R='/home/user/workspace/pin741/'
L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(L, "const MOST_WIRE = RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30 + 2", "const MOST_WIRE = RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30\n// What is drawn after the ball with the arrow, before its glass: the feet of the tongues that lick over its rim at the stand, and the fire's light on the arrow's upper edge. The ball is drawn over all else of the fire.\nconst fronted = new WeakMap<THREE.Object3D, Built>()\nconst MOST_FRONT = 2\nconst ORDER_FRONT = 900010")
sub(L, "  let w = wired.get(group)\n  if (fires.length === 0) {\n    if (b) b.mesh.visible = false\n    if (w) w.mesh.visible = false\n", "  let w = wired.get(group)\n  let f = fronted.get(group)\n  if (fires.length === 0) {\n    if (b) b.mesh.visible = false\n    if (w) w.mesh.visible = false\n    if (f) f.mesh.visible = false\n")
sub(L, "  const layers: number[][] = [[], [], [], [], [], [], []]\n  let n = 0\n  const put = (layer", "  const layers: number[][] = [[], [], [], [], [], [], [], []]\n  let n = 0\n  const put = (layer")
sub(L, "        put(5, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, 0)", "        put(7, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, 0)")
sub(L, "      if (CALM.washFront[0]! > 0) put(6, path[0]!", "      if (CALM.washFront[0]! > 0) put(7, path[0]!")
sub(L, "  const late = pick(4, 7).slice(0, MOST_WIRE)\n  if (late.length > 0 && !w) w = build(group, MOST_WIRE, 'pinfx-fire-wire', RIDE.order, wired)\n", "  const late = pick(4, 7).slice(0, MOST_WIRE)\n  if (late.length > 0 && !w) w = build(group, MOST_WIRE, 'pinfx-fire-wire', RIDE.order, wired)\n  const before = pick(7, 8).slice(0, MOST_FRONT)\n  if (before.length > 0 && !f) f = build(group, MOST_FRONT, 'pinfx-fire-front', ORDER_FRONT, fronted)\n")
sub(L, "  for (const [m, list] of [[b, order], [w, late]] as [Built | undefined, number[]][]) {", "  for (const [m, list] of [[b, order], [w, late], [f, before]] as [Built | undefined, number[]][]) {")
