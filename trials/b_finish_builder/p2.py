p='src/boss/finish/fx.ts'; s=open(p).read()
a=s.index("      for (let j = 0; j < BACK; j++) {")
b=s.index("      flames.count = n")
new = r"""      // In the power-up (`ring` 1) the fire is low: it laps at the feet and the ring, and a few thin licks rise past the arms. Without the ring it stands behind the whole figure.
      const low = fx.ring
      const mixed = (hi: number, lo: number): number => hi + (lo - hi) * low
      for (let j = 0; j < BACK; j++) {
        const u = (j + 0.5) / BACK
        const th = Math.PI * (0.92 - 0.84 * u)
        const seed = hash01(j, 5, SEED)
        const tall = mixed((96 + 34 * seed) * (0.8 + 0.3 * Math.sin(th)), 30 + 12 * seed) * grow
        flames.setMatrixAt(n, card(p, mixed(2 + Math.cos(th) * 20, (u - 0.5) * 84), mixed(26 + Math.sin(th) * 22, 0), -3.5, mixed(46 + 12 * seed, 40 + 8 * seed), tall, -Math.cos(th) * mixed(0.42, 0.2)))
        d[n * 4] = seed + 0.61
        d[n * 4 + 1] = 0.5 * Math.min(1, k) * (1 - 0.6 * fx.burst)
        d[n * 4 + 2] = 0.15
        d[n * 4 + 3] = 0
        n++
      }
      for (let j = 0; j < pieces.tongues; j++) {
        // Round the figure, from one shoe over the head to the other.
        const u = (j + 0.5) / pieces.tongues
        const th = Math.PI * (1.18 - 1.36 * u)
        const seed = hash01(j, 1, SEED)
        const rx = 37 + 8 * seed
        const ry = 50
        // The first three are the licks: thin, and as tall as the fists.
        const lick = j < 3
        const lx = lick ? [-47, 49, -58][j]! : ((j - 3 + 0.5) / (pieces.tongues - 3) - 0.5) * 112
        const ltall = lick ? [84, 92, 58][j]! * (0.85 + 0.3 * seed) : 20 + 16 * hash01(j, 2, SEED)
        const bx = mixed(2 + Math.cos(th) * rx * 0.86, lx)
        const by = mixed(44 + Math.sin(th) * ry * 0.8, 0)
        const tall = mixed((44 + 38 * hash01(j, 2, SEED)) * (1.1 - 0.25 * Math.max(0, Math.sin(th))), ltall) * grow
        flames.setMatrixAt(n, card(p, bx, by, -2.5, mixed(22 + 10 * seed, lick ? 11 + 3 * seed : 17 + 8 * seed), tall, mixed(-Math.cos(th) * 0.5, (seed - 0.5) * 0.3)))
        d[n * 4] = seed
        d[n * 4 + 1] = Math.min(1, k) * (1 - 0.6 * fx.burst)
        d[n * 4 + 2] = 0.15
        d[n * 4 + 3] = 0
        n++
      }
      const wide = 1 + 0.9 * fx.burst
      for (let j = 0; j < pieces.ring; j++) {
        const ph = (j / pieces.ring) * Math.PI * 2 + 0.3
        const seed = hash01(j, 3, SEED)
        const gx = Math.cos(ph) * 56 * wide
        const gy = Math.sin(ph) * 21 * wide
        // The ring is the main fire.
        const tall = (22 + 22 * hash01(j, 4, SEED)) * grow
        // On the ground: the card's foot is carried from the page to the figure's plane at height 0.
        const a = STAND.rise * p.rise
        flames.setMatrixAt(n, card(p, gx, -gy * Math.cos(a), gy * Math.sin(a), 13 + 7 * seed, tall, (seed - 0.5) * 0.5))
        d[n * 4] = seed + 0.37
        d[n * 4 + 1] = Math.min(1, k) * (1 - fx.burst) * fx.ring
        d[n * 4 + 2] = 0.5
        d[n * 4 + 3] = 1
        n++
      }
"""
s=s[:a]+new+s[b:]
open(p,'w').write(s)

p='src/cursor/stand/rig.ts'; s=open(p).read()
o="  power: P([0, 27], -0.14, [[-33, 61, 6], [36, 63, 6]], [1, 1], [[-27, 0], [29, 0]], { puff: 0.35, strain: 0.5 }),"
assert o in s
s=s.replace(o,"  power: P([0, 27], -0.14, [[-27, 67, 7], [29, 70, 7]], [1, 1], [[-27, 0], [29, 0]], { puff: 0.35, strain: 0.5 }),")
open(p,'w').write(s)
