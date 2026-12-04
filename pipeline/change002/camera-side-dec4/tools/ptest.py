p='/home/user/workspace/wja/tests/k-shots.test.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a))
    s=s.replace(a,b)
rep("import { project } from '../src/stage/camera'\n","import { project } from '../src/stage/camera'\nimport type { CameraPose } from '../src/stage/types'\nimport { CUE, setFilmFrame } from '../src/boss/film/cues'\n")
a=s.index("  it('pass no pillar close', () => {")
b=s.index("type Act = ")
new = r"""  it('pass no pillar closer than 85 px; pillar 3 alone, the stump it is, may stand nearer from the fire to the rise: the lens is then 20 px or more above its real top, 15 px or more clear of its side where it is not over it, and no part of the stump is inside the frame or within 2 percent of it', () => {
    const half = ARENA.pillar.side / 2
    const p3 = PILLARS.find((p) => p.id === STUMP.id)!
    const cut = WRECK?.pillarCuts?.().find((c) => PILLARS[c.index]!.id === STUMP.id)
    let top: number = STUMP.top
    if (cut && WRECK?.faceAt) {
      top = 0
      for (let u = -half; u <= half; u++) for (let v = -half; v <= half; v++) top = Math.max(top, WRECK.faceAt(cut, u, v))
      console.log('pillar 3 as the wreck cuts it: a stump from film frame', cut.born, 'its top at the highest, px', top.toFixed(1))
      expect(top).toBeLessThanOrEqual(STUMP.top)
      expect(cut.born).toBeLessThanOrEqual(STUMP.born)
    }
    const stumpAt = (film: number): V3[] => {
      const e = cut && SLABS?.slabMatrix ? SLABS.slabMatrix(cut.slab, film).elements : null
      return [0, top].flatMap((z) => [[-half, -half], [half, -half], [half, half], [-half, half]].map(([u, v]): V3 => {
        const [x, y] = [p3.x - 960 + u!, 540 - p3.y + v!]
        return e ? [e[0]! * x + e[4]! * y + e[8]! * z + e[12]!, e[1]! * x + e[5]! * y + e[9]! * z + e[13]!, e[2]! * x + e[6]! * y + e[10]! * z + e[14]!] : [x, y, z]
      }))
    }
    const RISE = FIRED + Math.round(rowOf('rise', true).from * FPS)
    let least = Infinity
    let where = ''
    const [low, seen, tight]: number[][] = [[], [], []]
    let [over, clear] = [Infinity, Infinity]
    for (let n = 0; n <= LAST; n++) {
      const shot = finishShot(n / FPS, FILM)
      if (!shot) continue
      const [x, y, z] = [shot.pose.eye[0] + 960, 540 - shot.pose.eye[1], shot.pose.eye[2]]
      for (const p of PILLARS) {
        if (p === p3 && n >= FIRED && n < RISE) continue
        const d = Math.hypot(Math.max(0, Math.abs(x - p.x) - half), Math.max(0, Math.abs(y - p.y) - half), Math.max(0, z - ARENA.pillar.high))
        if (d < least) [least, where] = [d, `frame ${n}, ${p.id}`]
      }
      if (n < FIRED || n >= RISE) continue
      const film = CUE.ARMS + n
      expect(film).toBeGreaterThanOrEqual(STUMP.born)
      const box = stumpAt(film)
      const up = shot.pose.eye[2] - Math.max(...box.map((c) => c[2]))
      const [xs, ys] = [box.map((c) => c[0]), box.map((c) => c[1])]
      const side = Math.hypot(Math.max(0, Math.min(...xs) - shot.pose.eye[0], shot.pose.eye[0] - Math.max(...xs)), Math.max(0, Math.min(...ys) - shot.pose.eye[1], shot.pose.eye[1] - Math.max(...ys)))
      over = Math.min(over, up)
      if (side > 0) clear = Math.min(clear, side)
      if (up < 20) low.push(film)
      if (side > 0 && side < 15) tight.push(film)
      if (inFrame(shot.pose, box, 0.02)) seen.push(film)
    }
    console.log('nearest body of a pillar to the lens, px', least.toFixed(1), where, '| over the top of the stump of pillar 3 by, px, at the least', over.toFixed(1), '| clear of its side by', clear.toFixed(1), '| film frames with a part of it in the frame', span(seen))
    expect(least, where).toBeGreaterThanOrEqual(85)
    expect(span(low), 'film frames on which the lens is less than 20 px above the top of the stump').toBe('none')
    expect(span(tight), 'film frames on which the lens is less than 15 px from the side of the stump').toBe('none')
    expect(span(seen), 'film frames on which a part of the stump of pillar 3 is inside the frame or within 2 percent of it').toBe('none')
  })
})

"""
s=s[:a]+new+s[b:]
helpers = r"""
type V3 = [number, number, number]
type Cut = { index: number; born: number; slab: number }
const WRECK = Object.values(import.meta.glob<{ pillarCuts?: () => Cut[]; faceAt?: (c: Cut, u: number, v: number) => number }>('../src/arena/wounds/cuts.ts', { eager: true }))[0]
const SLABS = Object.values(import.meta.glob<{ slabMatrix?: (index: number, frame: number | null) => { elements: ArrayLike<number> } }>('../src/arena/lava/slabs.ts', { eager: true }))[0]
// Pillar 3 as the wreck helper cuts it: a stump from film frame 8148, its top 129.4 px at the highest. These hold where its code is not in the tree and are checked against it where it is.
const STUMP = { id: 'pillar.3', born: 8148, top: 130 } as const
const span = (frames: number[]): string => (frames.length ? frames.reduce<number[][]>((runs, f) => { const last = runs[runs.length - 1]; if (last && f === last[1]! + 1) last[1] = f; else runs.push([f, f]); return runs }, []).map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', ') : 'none')
const clipped = (poly: V3[], n: V3, d: number): V3[] => {
  const out: V3[] = []
  const on = (p: V3): number => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]!
    const [da, db] = [on(a), on(b)]
    if (da >= 0) out.push(a)
    if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]) }
  })
  return out
}
// Whether any part of a box of 8 corners (the 4 of the foot, then the 4 of the top) lies inside the frame of a lens grown by `margin` of the frame on every side.
const inFrame = (pose: CameraPose, box: V3[], margin: number): boolean => {
  const t = Math.tan((pose.fov * Math.PI) / 360)
  const cam = box.map((p): V3 => { const q = project(pose, p); return [(q.x / 960 - 1) * t * (16 / 9) * q.depth, (1 - q.y / 540) * t * q.depth, q.depth] })
  const [tx, ty] = [t * (16 / 9) * (1 + 2 * margin), t * (1 + 2 * margin)]
  const planes: [V3, number][] = [[[0, 0, 1], 0.5], [[1, 0, tx], 0], [[-1, 0, tx], 0], [[0, 1, ty], 0], [[0, -1, ty], 0]]
  return [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].some((face) => {
    let poly = face.map((i) => cam[i]!)
    for (const [n, d] of planes) { poly = clipped(poly, n, d); if (poly.length < 3) return false }
    return true
  })
}
"""
rep("\ndescribe('the shots of the finish in the film', () => {", helpers+"\ndescribe('the shots of the finish in the film', () => {")
# stills by beat keep the far side
a="    for (const k of [rowOf('wide', true).a!, rowOf('wide', true).b!, rowOf('rise', true).a!]) expect(Math.sin((k.az * Math.PI) / 180)).toBeLessThan(-0.5)\n"
rep(a, a+r"""    const beat = (): Marks => marksOf(true, 0, SHOUT.fire - 0.45, Math.floor(SHOUT.fire * FPS) / FPS, 0)
    expect(FILM.real).toBe(true)
    expect(beat().real).toBe(false)
    setFilmFrame(CUE.FIRE)
    expect(beat().real).toBe(true)
    setFilmFrame(null)
    for (const name of ['wide', 'behind', 'room']) expect(rowOf(name, true, false), `${name} in a still by beat`).toEqual(rowOf(name))
    for (let n = FIRED; n < FIRED + Math.round(rowOf('rise', true).from * FPS); n++) {
      const still = poseOf(finishRig(n / FPS, beat()).rig)
      expect(still.eye[1]! - still.target[1]!, `frame ${n}, a still by beat looks from the far side as before`).toBeGreaterThan(100)
    }
""")
rep("finishShot, climbOf,","finishShot, climbOf,") 
import re
m=re.search(r"import \{ ([^}]*) \} from '../src/boss/finish/camera'", s)
assert m
if 'type Marks' not in m.group(1):
    s=s.replace(m.group(0), "import { "+m.group(1)+", type Marks } from '../src/boss/finish/camera'")
open(p,'w').write(s)
