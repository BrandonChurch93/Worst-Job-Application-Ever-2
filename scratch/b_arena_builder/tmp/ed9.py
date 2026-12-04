p='src/arena/afterblast.ts'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("""    { along: 200, across: -35, tall: 470, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 345, wide: 110, wind: [150, -22] },
    { along: -200, across: -152, tall: 390, wide: 105, wind: [80, -12] },
    { along: 310, across: -40, tall: 430, wide: 125, wind: [185, -28] },
    { along: 380, across: 60, tall: 300, wide: 100, wind: [130, -18] }
  ] as readonly { along: number; across: number; tall: number; wide: number; wind: readonly [number, number] }[],""",
"""    { along: 200, across: -35, tall: 470, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 345, wide: 110, wind: [150, -22] },
    { along: 310, across: -40, tall: 430, wide: 125, wind: [185, -28] },
    { along: -235, across: 0, tall: 390, wide: 105, wind: [90, -14], brief: true },
    { along: -150, across: 0, tall: 300, wide: 85, wind: [70, -10], brief: true }
  ] as readonly { along: number; across: number; tall: number; wide: number; wind: readonly [number, number]; brief?: boolean }[],
  brief: { near: 10, soft: 70 },""")
rep("""// A column stands beyond the button along the blast's line, on the side away from the arrow, or on the channel's upper bank at
// least `bank` px up the page from the line he walks on and left of the words: nearer his line his own box would cut it as he
// walks, and straight up the page from the button the words would.""",
"""// A column stands beyond the button along the blast's line, on the side away from the arrow, and stays; or it is `brief`: it
// stands on the crack down the middle of the channel between him and the button (its foot is set on that crack, `across` from
// it), smokes from the blast's end and gives way as he walks up to it: none of it is left when his box is within `brief.near`
// page px of it, all of it `brief.soft` px further off. Straight up the page from the button the words leave no foot.""")
rep("footOff: 44, bank: 130,","footOff: 44,")
rep("""export interface Column { x: number; y: number; tall: number; wide: number; wind: readonly [number, number]; seed: number }
export function columnsOf(s: Scorch, seed: number): Column[] {
  return AFTER.columns.map((c, i) => ({
    x: s.bx + s.ux * c.along - s.uy * c.across, y: s.by + s.uy * c.along + s.ux * c.across,
    tall: c.tall, wide: c.wide, wind: c.wind, seed: rnd(seed, 470, i)
  }))
}""","""export interface Column { x: number; y: number; tall: number; wide: number; wind: readonly [number, number]; seed: number; brief: boolean }
export function columnsOf(s: Scorch, seed: number): Column[] {
  let line: Array<{ a: number; o: number }> | null = null
  // How far the crack down the middle of the channel lies from the blast's line at a place along it, px.
  const crack = (a: number): number => {
    line ??= veinOf(s, seed).line
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1]!, q = line[i]!
      if (a >= p.a && a <= q.a) return p.o + ((q.o - p.o) * (a - p.a)) / Math.max(1e-6, q.a - p.a)
    }
    return 0
  }
  return AFTER.columns.map((c, i) => {
    const across = c.across + (c.brief ? crack(s.at + c.along) : 0)
    return {
      x: s.bx + s.ux * c.along - s.uy * across, y: s.by + s.uy * c.along + s.ux * across,
      tall: c.tall, wide: c.wide, wind: c.wind, seed: rnd(seed, 470, i), brief: !!c.brief
    }
  })
}
// How much of a column there is by where the arrow's figure stands (page px; null: he is not there): all of a column that stays;
// a brief one gives way as his box comes up to it.
export function columnLife(c: Column, fig: { x: number; y: number } | null): number {
  if (!c.brief || !fig) return 1
  const F = AFTER.figure
  const gap = offBox([fig.x + F.x0, fig.y + F.y0, fig.x + F.x1, fig.y + F.y1], c.x, c.y, c.wide / 2)
  return smooth((gap - AFTER.brief.near) / AFTER.brief.soft)
}""")
rep("import { SCORCH, type Scorch } from './scorch'","import { veinOf, type Scorch } from './scorch'")
# shader: aLook vec4
rep("const rib = new THREE.BufferAttribute(new Float32Array(verts * 3), 3), look = new THREE.BufferAttribute(new Float32Array(verts * 3), 3)","const rib = new THREE.BufferAttribute(new Float32Array(verts * 3), 3), look = new THREE.BufferAttribute(new Float32Array(verts * 4), 4)")
rep("      attribute vec3 aLook;\n","      attribute vec4 aLook;\n")
rep("      varying vec3 vLook;\n","      varying vec4 vLook;\n",2)
rep("* top * step( up, on ) * uAll * aShare( vAt );","* top * step( up, on ) * uAll * vLook.w * aShare( vAt );")
rep("""      for (const c of columnsOf(s, seed)) {
        const risen = columnRisen(c, t)""","""      for (const c of columns(s, seed)) {
        const risen = columnRisen(c, t), life = columnLife(c, fig)""")
rep("look.setXYZ(v, columnWide(c, up), risen, c.tall)","look.setXYZW(v, columnWide(c, up), risen, c.tall, life)")
rep("""  let figure: { x: number; y: number } | null = null, tip = 0
""","""  let figure: { x: number; y: number } | null = null, tip = 0
  // The columns of the scorch last asked for: they do not change while it is the same one.
  let held: { key: string; cols: Column[] } | null = null
  const columns = (s: Scorch, seed: number): Column[] => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (held?.key !== key) held = { key, cols: columnsOf(s, seed) }
    return held.cols
  }
""")
open(p,'w').write(s)
