R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:50], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'; P='src/pages/step3/pinfx.ts'
sub(C, "lamp: [1, 0.5, 0.17],", "wires: 0, corona: 0, lamp: [1, 0.5, 0.17],")
sub(C, "The smoke is threads `smokeLong` balls long along the way the ball came.\n", "The smoke is threads `smokeLong` balls long along the way the ball came. On the ride the glow laid along the wires is drawn at `wires` of itself (0: a strip laid beside a wire reads as paint) and the white-gold corona at `corona` of itself (0: ahead of the ball it is a cream fan in the air).\n// The fire's light on its own ball (film only) is not drawn here: the ball with the arrow is drawn by its own file, which reads the shape `pinfx.warm`, written while the clear ball burns. `v` = strength (0 to 1), the unit vector from the ball's middle toward the fire in page units (x right, y down the page, z up), then the light's colour (linear). The fire lies back along the way the ball came (`back` film frames) and `up` above that, straight above a ball slower than `moves` balls a second; the strength is `level` off the wire, `ride` on it, `comet` in the last shot, and `stand` of that while the fire is taken down for the stand.\nexport const WARM = { back: 3, up: 0.35, moves: 1.5, level: 0.7, ride: 1, comet: 1, stand: 0.6, colour: [1, 0.5, 0.15] }\n")
sub(L, "for (let j = 0; j < RAIL.frames && j / TRACK.hz < since && level > 0; j++) {", "const wires = level * (1 - (1 - RIDE.wires) * ride)\n    for (let j = 0; j < RAIL.frames && j / TRACK.hz < since && wires > 0; j++) {")
sub(L, "RAIL.wide, 0, chance(j, side + 3), 9, level, steel, cool, RAIL.lift)", "RAIL.wide, 0, chance(j, side + 3), 9, wires, steel, cool, RAIL.lift)")
sub(L, "0.61, 11, level * Math.max(0, 1 - comet * COMET.coronaOut) *", "0.61, 11, level * (1 - (1 - RIDE.corona) * ride) * Math.max(0, 1 - comet * COMET.coronaOut) *")
sub(L, "RAIL, RIDE, TOWN,", "RAIL, RIDE, TOWN,")
sub(P, "    out.push({ id: `pinfx.fire.${ball}`, part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v })\n",
"""    out.push({ id: `pinfx.fire.${ball}`, part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v })
    // The fire's light on its own ball: where the fire lies as seen from the ball's middle, and how strong (see WARM). The ball's own file draws it.
    if (ball === 0 && level > 0) {
      const p = wasAt(track, 0, time, WARM.back / TRACK.hz) ?? head
      const went = Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2])
      const moving = Math.min(1, went / BALL / (WARM.back / TRACK.hz) / WARM.moves)
      const dx = went > 0 ? ((p[0] - head[0]) / went) * moving : 0
      const dy = went > 0 ? ((p[1] - head[1]) / went) * moving : 0
      const dz = (went > 0 ? ((p[2] - head[2]) / went) * moving : 0) + WARM.up * moving + (1 - moving)
      const dl = Math.hypot(dx, dy, dz) || 1
      const strength = Math.max(0, Math.min(1, level * (WARM.level + (WARM.ride - WARM.level) * rideAt(time) + (WARM.comet - WARM.level) * v[4]!) * (1 - (1 - WARM.stand) * calmAt(time))))
      out.push({ id: 'pinfx.warm', part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v: [strength, dx / dl, dy / dl, dz / dl, WARM.colour[0]!, WARM.colour[1]!, WARM.colour[2]!] })
    }
""")
