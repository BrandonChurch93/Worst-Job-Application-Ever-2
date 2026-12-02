// The shape of a low broken piece of the floor (the slam's front plates, their halves, the chips and the small stones by them): one piece of floor with a ragged outline, a broken
// side all round it and a thin worn rim where its top meets that side.
// (The sheet critic on sheet 75a, 1:49 AM MT, December 2: "a flat outline on an empty plain"; the side of a piece a black strip. "Thickness without height: each low piece tipped
// 3 to 8 degrees, one edge 6 to 20 px proud at 1920 with a broken side (floor grey, 20 to 30 levels darker, rough, a lit rim of 1 to 2 px from the nearest light) ... No flat
// black wider than 3 px at 960 on any piece"; "the brown strip: to the floor's grey".) MEASURED on render l3c, frame 8515: the sides of the five-cornered box stood near black
// and brown, lit only from below, because a side's own direction takes none of the room's light from above.
import * as THREE from 'three'
import { LOW_RIM } from './plan'

// rag: the outline, in the piece's own square (its long way first, half a unit each way): the five corners of LOW_RIM, in their order, with two more on each edge, a little in or
// out of the straight line. side: how dark each stretch of the broken side is against the top, from and to; under: the underside. rim: the worn rim's width and depth as shares of
// the piece's long way and of its thickness, and how pale it is. lean: how far a side's direction is laid back toward the top's, for the light it takes: the room's light falls
// from above, and a broken face is rough and takes it nearly as the floor does. size: the long way, the width and the thickness that lean is set for.
export const LOW = { more: [[0.5, -0.1], [0.47, 0.18], [0.22, 0.44], [0.05, 0.5], [-0.3, 0.27], [-0.42, 0.22], [-0.46, -0.16], [-0.36, -0.22], [-0.02, -0.5], [0.2, -0.45]], side: [0.7, 0.86], under: 0.6, rim: { wide: 0.012, deep: 0.12, pale: 1.08 }, lean: [0.5, 0.86], size: [40, 28, 3.8] } as const

// The outline: fifteen corners, going round the same way as LOW_RIM.
export function lowOutline(): [number, number][] {
  const out: [number, number][] = []
  LOW_RIM.forEach((p, i) => { out.push([p[0], p[1]], [LOW.more[2 * i]![0], LOW.more[2 * i]![1]], [LOW.more[2 * i + 1]![0], LOW.more[2 * i + 1]![1]]) })
  return out
}

const hash = (i: number, salt: number): number => { const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s) }

// The piece: positions in a unit box (z from -0.5 to 0.5), a direction for the light at every corner, and how dark it is there (`color`).
export function lowGeometry(): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, R = LOW.rim
  const at: number[] = [], nor: number[] = [], col: number[] = []
  const tri = (a: number[], b: number[], c: number[], na: number[], k: number): void => { at.push(...a, ...b, ...c); nor.push(...na, ...na, ...na); col.push(k, k, k, k, k, k, k, k, k) }
  // the outline of the top, drawn in by the rim's width
  const top = rim.map(([u, v]) => { const l = Math.hypot(u, v) || 1; return [u - (u / l) * R.wide, v - (v / l) * R.wide * (LOW.size[0] / LOW.size[1])] as [number, number] })
  for (let i = 0; i < n; i++) {
    const a = rim[i]!, b = rim[(i + 1) % n]!, ta = top[i]!, tb = top[(i + 1) % n]!
    // the top, a fan about its middle
    tri([0, 0, 0.5], [ta[0], ta[1], 0.5], [tb[0], tb[1], 0.5], [0, 0, 1], 1)
    tri([0, 0, -0.5], [b[0], b[1], -0.5], [a[0], a[1], -0.5], [0, 0, -1], LOW.under)
    // this stretch of the side: its direction outward, in the room (the box is stretched by `size`), laid back toward the top's
    const ex = (b[0] - a[0]) * LOW.size[0], ey = (b[1] - a[1]) * LOW.size[1], l = Math.hypot(ex, ey) || 1
    const ox = ey / l, oy = -ex / l
    const side = [ox * LOW.lean[0] * LOW.size[0], oy * LOW.lean[0] * LOW.size[1], LOW.lean[1] * LOW.size[2]]
    const sl = Math.hypot(side[0]!, side[1]!, side[2]!)
    const sn = side.map((c) => c / sl)
    const dark = LOW.side[0] + (LOW.side[1] - LOW.side[0]) * hash(i, 1)
    const z1 = 0.5 - R.deep
    // (a broken face is not one flat sheet: each stretch stands a little in or out at its foot)
    const foot = 1 + 0.03 * (hash(i, 2) - 0.5), fa = [a[0] * foot, a[1] * foot], fb = [b[0] * foot, b[1] * foot]
    tri([fa[0]!, fa[1]!, -0.5], [fb[0]!, fb[1]!, -0.5], [b[0], b[1], z1], sn, dark)
    tri([fa[0]!, fa[1]!, -0.5], [b[0], b[1], z1], [a[0], a[1], z1], sn, dark * (0.9 + 0.1 * hash(i, 3)))
    // the worn rim between the side and the top: it faces half up and half outward, and takes the nearest light
    const rn = [ox * 0.7 * LOW.size[0], oy * 0.7 * LOW.size[1], 0.7 * LOW.size[2]], rl = Math.hypot(rn[0]!, rn[1]!, rn[2]!)
    const rr = rn.map((c) => c / rl)
    tri([a[0], a[1], z1], [b[0], b[1], z1], [tb[0], tb[1], 0.5], rr, R.pale)
    tri([a[0], a[1], z1], [tb[0], tb[1], 0.5], [ta[0], ta[1], 0.5], rr, R.pale)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

// A piece of the floor heaved up along a break (the slam's wall: the slab he lay on, the plates between the net's cracks, the lips of the front): a solid wedge, its top flush
// with the floor at the hinge (x +0.5) and one unit high at its broken end (x -0.5), nothing under the floor and no hollow under it. Its height is the matrix's third scale, so
// it rises and lies back by that one number.
// (The sheet critic on sheet 79s, 4:37 AM MT, December 2: "dark heart, a lit lip that is seen at 480"; plates "dark on the broken side. The flat table is the fault". MEASURED
// on render l9s, frames 8242 and 8244 through the slam's low lens: a low plate's broken end stood 2.6 px high over a hollow one sees through, its side 14 to 30 in 100 darker
// than the floor: a pale strip on a pale floor.) face: how dark the broken faces are against the top, from and to; lip: the lit lip along the broken edge: its width as a share
// of the piece's long way, its depth as a share of its height, how pale it is; top: the top's own tone toward the broken edge (a heaved top turns from the room's light).
// hot: the colour of the lit edge of a lip the slam's wall lifts in the far dark band, the floor's own hot colour, in linear light (the sheet critic on sheet 81s,
// 6:04 AM MT, December 2: "In the far dark band a thin lit edge on each lip, 2 to 3 px, in the floor's own hot colour, no haze: yes, as a trial").
export const HEAVE = { face: [0.3, 0.44], lip: { wide: 0.05, deep: 0.16, pale: 1.16 }, top: [1, 0.9], hot: [1, 0.42, 0.13], under: 0.24, foot: 0.3 } as const
// (under: a lip of the slam's wall is heaved whole: its low end stands this share of its height off the floor, a dark broken face under the lit top: the "dark gap under it" of
// the sheet critic, 7:47 AM MT, December 2; foot: the share of that face, from the floor up, that the hot edge takes: "the hot edge thin and in the gap, not a stroke along the top".)
// The hot edge of a lip of the slam's wall alone: a thin band at the foot of the dark face under its low end, a hair proud of it, so that it can be drawn in a colour of its
// own with the wedge's own matrix (index.ts: the lips of the slam's wall). It lies in the gap under the piece, not along its top.
export function heaveEdgeGeometry(): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, at: number[] = []
  const z1 = HEAVE.under * HEAVE.foot
  for (let i = 0; i < n; i++) {
    const a = rim[i]!, b = rim[(i + 1) % n]!
    // (the low end: the straight side at x +0.5)
    if (a[0] < 0.45 || b[0] < 0.45) continue
    const ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1, ox = (ey / l) * 0.012, oy = (-ex / l) * 0.012
    // (short of the face's ends, thinning to them)
    const pa = [a[0] + ex * 0.12 + ox, a[1] + ey * 0.12 + oy], pb = [b[0] - ex * 0.14 + ox, b[1] - ey * 0.14 + oy], pm = [(pa[0]! + pb[0]!) / 2, (pa[1]! + pb[1]!) / 2]
    at.push(pa[0]!, pa[1]!, 0.004, pm[0]!, pm[1]!, 0.004, pm[0]!, pm[1]!, z1)
    at.push(pm[0]!, pm[1]!, 0.004, pb[0]!, pb[1]!, 0.004, pm[0]!, pm[1]!, z1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  return g
}
export function heaveGeometry(under = 0): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, L = HEAVE.lip
  const at: number[] = [], nor: number[] = [], col: number[] = []
  const tri = (a: number[], b: number[], c: number[], na: number[], ka: number, kb: number, kc: number): void => { at.push(...a, ...b, ...c); nor.push(...na, ...na, ...na); col.push(ka, ka, ka, kb, kb, kb, kc, kc, kc) }
  // (under: the share of its height that its low end stands off the floor; 0: flush at the hinge)
  const high = (u: number): number => under + (1 - under) * Math.max(0, 0.5 - u)
  const tone = (u: number): number => HEAVE.top[0] + (HEAVE.top[1] - HEAVE.top[0]) * Math.max(0, 0.5 - u)
  const top = rim.map(([u, v]) => { const l = Math.hypot(u, v) || 1; return [u - (u / l) * L.wide, v - (v / l) * L.wide] as [number, number] })
  for (let i = 0; i < n; i++) {
    const a = rim[i]!, b = rim[(i + 1) % n]!, ta = top[i]!, tb = top[(i + 1) % n]!
    // the top, a fan about its middle: it slopes up to the broken end
    tri([0, 0, high(0)], [ta[0], ta[1], high(ta[0])], [tb[0], tb[1], high(tb[0])], [0.2, 0, 0.98], tone(0), tone(ta[0]), tone(tb[0]))
    const ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1
    const ox = ey / l, oy = -ex / l
    // the broken face under this stretch of the outline, from the floor to the lip: dark, each stretch its own tone, standing a little in or out at its foot
    const dark = HEAVE.face[0] + (HEAVE.face[1] - HEAVE.face[0]) * hash(i, 11)
    const foot = 1 + 0.03 * (hash(i, 12) - 0.5), fa = [a[0] * foot, a[1] * foot], fb = [b[0] * foot, b[1] * foot]
    const za = high(a[0]) * (1 - L.deep), zb = high(b[0]) * (1 - L.deep)
    const sn = [ox * 0.8, oy * 0.8, 0.6]
    if (za > 0 || zb > 0) {
      tri([fa[0]!, fa[1]!, 0], [fb[0]!, fb[1]!, 0], [b[0], b[1], zb], sn, dark, dark, dark)
      tri([fa[0]!, fa[1]!, 0], [b[0], b[1], zb], [a[0], a[1], za], sn, dark * 0.92, dark * 0.92, dark * 0.92)
    }
    // the lit lip between the face and the top: it faces half up and half outward and takes the room's light
    const rn = [ox * 0.6, oy * 0.6, 0.8]
    tri([a[0], a[1], za], [b[0], b[1], zb], [tb[0], tb[1], high(tb[0])], rn, L.pale, L.pale, L.pale)
    tri([a[0], a[1], za], [tb[0], tb[1], high(tb[0])], [ta[0], ta[1], high(ta[0])], rn, L.pale, L.pale, L.pale)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}
