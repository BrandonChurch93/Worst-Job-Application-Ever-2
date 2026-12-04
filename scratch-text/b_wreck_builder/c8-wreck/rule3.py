def patch(p, reps):
    s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1, (p, a[:60], s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
patch('src/arena/wounds/furrow.ts', [
 ("  // A burst along the furrow at each of the boss's breaks:",
  "  // The wake (the Builder, 11:26 AM MT: along both sides slabs lift, tip and are thrown up and outward as the head passes): a slab from each lip at each step, the frame the head passes it or up to `late` frames after; the share of places that throw none.\n  wake: { size: [38, 92], out: [50, 250], high: [90, 250], air: [0.5, 1.0], late: 3, skip: 0.2 },\n  // Dust thrown out from the lips while the beam burns: one puff every `dustEvery` frames.\n  dustEvery: 5, dustSize: [60, 120],\n  // A burst along the furrow at each of the boss's breaks:"),
 ("chunk: { every: [3, 5], size: [16, 46],", "chunk: { every: [3, 5], group: 3, size: [18, 60],"),
 ("// The chunks thrown off while the beam burns, one every few frames, from a step the head has passed.",
  """// The wake: a slab thrown up and out from each lip as the head passes.
export function furrowWake(): Lump[] {
  const W = FURROW.wake, out: Lump[] = []
  furrow().forEach((s, i) => {
    for (const side of [-1, 1]) {
      const id = 5000 + i * 2 + (side > 0 ? 1 : 0)
      if (h(id, 90) < W.skip) continue
      const lip = s.half * FURROW.shoulder * lipAt(i, side)
      const l = thrown(id, { x: s.x + side * s.nx * lip, y: s.y + side * s.ny * lip }, s, side, s.born + Math.round(W.late * h(id, 91)), span(W.size, h(id, 92)), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5), span(W.high, h(id, 94)), span(W.air, h(id, 95)), 0.2 + 0.18 * h(id, 96), 0.45 + 0.55 * h(id, 97), false)
      if (l) out.push(l)
    }
  })
  return out
}

// The chunks thrown off while the beam burns, a few every few frames, from steps the head has passed."""),
 ("""    if (cut.length) {
      const s = cut[Math.floor(h(j, 50) * cut.length)]!
      const side = h(j, 51) < 0.5 ? -1 : 1
      const l = thrown(2000 + j,""", """    for (let g = 0; g < (cut.length ? C.group : 0); g++) {
      const s = cut[Math.floor(h(j * 7 + g, 50) * cut.length)]!
      const side = h(j * 7 + g, 51) < 0.5 ? -1 : 1
      const l = thrown(2000 + j * 7 + g,"""),
 ("life: [s.born, FURROW.lipCool, 1, FURROW.lipKept], seed: 900 + id })", "life: [s.born, (beamEnd() - s.born) / 60 + FURROW.lipCool, 1, FURROW.lipKept], seed: 900 + id })"),
 ("""  const end = beamEnd()
  const line = furrow()
  const each = Math.max(1, Math.round(FURROW.smoke / FURROW.step))""", """  const end = beamEnd()
  const line = furrow()
  // Dust from the lips while the beam burns.
  for (let f = CUE.FIRE + 4, j = 0; f <= end; f += FURROW.dustEvery, j++) {
    const cut = line.filter((s) => s.born <= f)
    if (!cut.length) continue
    const s = cut[Math.floor(h(j, 110) * cut.length)]!, side = j % 2 ? 1 : -1
    add({ x: s.x + side * s.nx * s.half * FURROW.shoulder, y: s.y + side * s.ny * s.half * FURROW.shoulder, z: 8, size: span(FURROW.dustSize, h(j, 111)), born: f, smoke: false, seed: h(j, 112), far: 70 + 110 * h(j, 113), wx: side * s.nx, wy: side * s.ny })
  }
  const each = Math.max(1, Math.round(FURROW.smoke / FURROW.step))"""),
])
s=open('src/arena/wounds/furrow.ts').read()
import re
# thrown(): an optional last argument: may the start side be swapped
a="function thrown(seed: number, from: { x: number; y: number }, s: Rut, side: number, born: number, size: number, far: number, high: number, air: number, flat: number, pale: number): Lump | null {"
assert s.count(a)==1
s=s.replace(a,"function thrown(seed: number, from: { x: number; y: number }, s: Rut, side: number, born: number, size: number, far: number, high: number, air: number, flat: number, pale: number, swap = true): Lump | null {")
a="    if (!furrowFree(px, py, born, size / 2)) { side = -side; continue }"
assert s.count(a)==1
s=s.replace(a,"    if (!furrowFree(px, py, born, size / 2)) { if (swap) side = -side; continue }")
open('src/arena/wounds/furrow.ts','w').write(s)
patch('src/arena/wounds/index.ts', [
 ("for (const l of [...furrowBow(), ...furrowChunks(), ...furrowBurstLumps(), ...furrowSlag()])", "for (const l of [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowBurstLumps(), ...furrowSlag()])"),
 ("furrowSlag, lipAt,", "furrowSlag, furrowWake, lipAt,"),
])
patch('tests/c8-wounds-furrow.test.ts', [
 ("    const rest = [...furrowBow(), ...furrowChunks(),", "    const rest = [...furrowBow(), ...furrowWake(), ...furrowChunks(),"),
 ("furrowSlag, lipAt, sweptAt }", "furrowSlag, furrowWake, lipAt, sweptAt }"),
 ("  it('bursts along the furrow at each of the boss\\'s five breaks', () => {", """  it('throws a wake of slabs up and out from both lips as the head passes', () => {
    const wake = furrowWake(), line = furrow()
    expect(wake.length).toBeGreaterThanOrEqual(line.length)
    let left = 0, right = 0
    for (const l of wake) {
      let near = line[0]!
      for (const s of line) if (Math.hypot(s.x - l.x0, s.y - l.y0) < Math.hypot(near.x - l.x0, near.y - l.y0)) near = s
      // Thrown the frame the head passes its place, or a few frames after; from the lip, to rest beyond the rim on its own side.
      expect(l.born).toBeGreaterThanOrEqual(near.born)
      expect(l.born).toBeLessThanOrEqual(near.born + FURROW.wake.late + 2)
      const from = (l.x0 - near.x) * near.nx + (l.y0 - near.y) * near.ny, to = (l.x - near.x) * near.nx + (l.y - near.y) * near.ny
      expect(Math.sign(to)).toBe(Math.sign(from))
      expect(Math.abs(to)).toBeGreaterThan(Math.abs(from))
      expect(l.high).toBeGreaterThanOrEqual(FURROW.wake.high[0])
      if (from > 0) right++; else left++
    }
    expect(left).toBeGreaterThan(line.length * 0.3)
    expect(right).toBeGreaterThan(line.length * 0.3)
    // Dust from the lips while the beam burns.
    expect(furrowPuffs().filter((p) => !p.puff.smoke && !BREAKS.includes(p.puff.born as never)).length).toBeGreaterThanOrEqual(20)
  })

  it('bursts along the furrow at each of the boss\\'s five breaks', () => {"""),
])
