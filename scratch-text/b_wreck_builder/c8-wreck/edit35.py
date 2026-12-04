def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; T='tests/c8-wounds-furrow.test.ts'
rep(F,"  rim: { high: [10, 24], tip: [0.4, 0.85], wide: [16, 40], under: 6, back: [0, 22, 44, 66] },","  // head: (the Builder, 5:41 PM MT: nothing lies across the arrow, dark or pale. MEASURED at 10250 from above: two rim slabs on the far lip stood at the arrow's head, one touching its tip in the picture.)\n  // On the side of his walk away from the lens (north of the walk's line) no rim slab stands within `head` px of that line: the home view sees his whole height against bare floor.\n  rim: { high: [10, 24], tip: [0.4, 0.85], wide: [16, 40], under: 6, back: [0, 22, 44, 66], head: 170 },")
rep(F,"  if (nearArrow(px, py, born, half) || byFinish(px, py, half)) return false\n  return lipMayStand(","  if (nearArrow(px, py, born, half) || byFinish(px, py, half)) return false\n  if (behindWalk(px, py, half)) return false\n  return lipMayStand(")
rep(F,"// May a fixed rim slab of this half size and height stand at this place of the page from `born` on, where the beam's head passes at `passes`?","""// Does a thing of this half size at (px, py) stand where the home view sees the walking arrow's body: north of the walk's line and within `rim.head` px of it?
export function behindWalk(px: number, py: number, half: number): boolean {
  const w = walkLine()
  const vx = w.to.x - w.from.x, vy = w.to.y - w.from.y
  const t = Math.max(0, Math.min(1, ((px - w.from.x) * vx + (py - w.from.y) * vy) / Math.max(vx * vx + vy * vy, 1e-9)))
  return py < w.from.y + vy * t && offWalk(px, py) - half < FURROW.rim.head
}
// May a fixed rim slab of this half size and height stand at this place of the page from `born` on, where the beam's head passes at `passes`?""")
rep(F,"import { KEEP, lipMayStand, nearKeep, offButton } from '../clear'","import { KEEP, lipMayStand, nearKeep, offButton, offWalk, walkLine } from '../clear'")
rep(T,"import { FURROW, frontAt, tornAt, beamEnd,","import { FURROW, behindWalk, frontAt, tornAt, beamEnd,")
rep(T,"  it('bursts along the furrow at each of the boss\\'s five breaks', () => {","""  it('stands no slab behind the walking arrow: none of its lip plates north of his walk within rim.head px of it', () => {
    // (The Builder, 5:41 PM MT: nothing lies across the arrow, dark or pale.)
    const w = walkLine()
    expect(FURROW.rim.head).toBeGreaterThanOrEqual(150)
    let seen = 0
    for (const p of furrowPlates()) {
      const high = p.long * Math.sin(p.tip)
      if (high <= 6) continue
      // Its middle on the floor, page px.
      const mx = p.x - Math.cos(p.out) * p.long * Math.cos(p.tip) / 2 + PAGE.w / 2, my = PAGE.h / 2 - (p.y - Math.sin(p.out) * p.long * Math.cos(p.tip) / 2)
      seen++
      expect(behindWalk(mx, my, 0), `plate at ${mx.toFixed(0)},${my.toFixed(0)}`).toBe(false)
    }
    expect(seen).toBeGreaterThanOrEqual(20)
    // The rule looks north of the line only: a place as far south of it is free.
    const mid = { x: (w.from.x + w.to.x) / 2, y: (w.from.y + w.to.y) / 2 }
    expect(behindWalk(mid.x, mid.y - 100, 0)).toBe(true)
    expect(behindWalk(mid.x, mid.y + 100, 0)).toBe(false)
  })

  it('bursts along the furrow at each of the boss\\'s five breaks', () => {""")
