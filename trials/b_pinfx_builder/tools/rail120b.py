R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
c='src/table/pinfx.ts'
sub(c, "export const RIDE = { from: 'ramp-roll', to: 'spiral', ease: 0.08,", "// The ride does not end at the event `to`: the ball goes on down the spiral, and the fire stays the same fire for up to `after` seconds more, for as long as the ball is off the floor (its foot more than `RAIL.over` above its tier's floor on most of its last `aloft` film frames). So it ends where the ball lands, wherever the route puts that.\nexport const RIDE = { from: 'ramp-roll', to: 'spiral', after: 1.2, aloft: 5, ease: 0.08,")
p='src/pages/step3/pinfx.ts'
sub(p, "x.second > e.second)?.second ?? e.second])", "x.second > e.second)?.second ?? e.second]).map((r) => [r[0]!, r[1]! > r[0]! ? r[1]! + RIDE.after : r[1]!])")
f='src/table/real/lights/pinfx.ts'
sub(f, "    const ride = ball === 0 && level > 0 && comet === 0 ? (ctx.byId.get('pinfx.ride')?.v?.[0] ?? 0) : 0\n",
"""    let ride = ball === 0 && level > 0 && comet === 0 ? (ctx.byId.get('pinfx.ride')?.v?.[0] ?? 0) : 0
    if (ride > 0) {
      // Only while the ball is off the floor: on the wire and down the spiral.
      let up = 0
      for (let j = 0; j < RIDE.aloft; j++) if (path[j * 3 + 2]! - BALL / 2 >= RAIL.over * BALL) up++
      ride *= Math.min(1, up / (RIDE.aloft - 1))
    }
""")
print('ok')
