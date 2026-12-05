import './setup'
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { at } from '../src/scenes/fight/clock'
import { atOf } from '../src/scenes/fight/contract'
import { BTN, LEG } from '../src/boss/look1/numbers'
import { MEETS, OLD, SHED, SLAM_FOOT, act, pointOf, type Stance } from '../src/scenes/fight/kit/machine-acts'
import { BARES, GAPE, ROUND_ONE, bound53, parts, roundOne, type Tell } from '../src/scenes/fight/kit/machine-beating'
import { ROARS, machineStates } from '../src/scenes/fight/kit/machine-states'

const LENSES = import.meta.glob<{ lensPlan53?: (n: number) => { eye: readonly [number, number, number] } | null }>('../src/scenes/fight/kit/lens53.ts', { eager: true })
const lensOf = Object.values(LENSES)[0]?.lensPlan53

const figure = () => {
  const look = makeBoss(), group = new THREE.Group(), room = new THREE.Group()
  room.add(group); group.add(look.object)
  return { m: { look, states: machineStates(look.object), group }, room, look, group }
}
const v = new THREE.Vector3()
const boxOf = (o: THREE.Object3D): { x: number; y: number; low: number; top: number } => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9
  o.traverse((k) => {
    const mesh = k as THREE.Mesh, p = mesh.isMesh ? mesh.geometry.getAttribute('position') : null
    if (!p) return
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(mesh.matrixWorld)
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z)
    }
  })
  return { x: (x0 + x1) / 2 + 960, y: 540 - (y0 + y1) / 2, low: z0, top: z1 }
}
const printOf = (o: THREE.Object3D): { x: number; y: number; wide: number; tall: number } => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
  o.traverse((k) => {
    const mesh = k as THREE.Mesh, p = mesh.isMesh ? mesh.geometry.getAttribute('position') : null
    if (!p) return
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(mesh.matrixWorld)
      if (v.z < 4) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y) }
    }
  })
  return { x: (x0 + x1) / 2 + 960, y: 540 - (y0 + y1) / 2, wide: x1 - x0, tall: y1 - y0 }
}
const solidOf = (mesh: THREE.Mesh): boolean => { const ms = Array.isArray(mesh.material) ? mesh.material : [mesh.material]; return !ms.every((q) => q.blending !== THREE.NormalBlending || !q.depthWrite) }
const shownOf = (o: THREE.Object3D): boolean => { let k: THREE.Object3D | null = o; while (k) { if (!k.visible) return false; k = k.parent } return true }
const stillRuns = (f: ReturnType<typeof figure>, pose: (n: number) => void, from: number, to: number, least: number): [number, number][] => {
  const meshes: THREE.Mesh[] = []
  f.look.object.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh && mesh.geometry.getAttribute('position')) meshes.push(mesh) })
  const was = meshes.map(() => new THREE.Matrix4()), seen = meshes.map(() => false), a = new THREE.Vector3(), b = new THREE.Vector3()
  const counts = (mesh: THREE.Mesh): boolean => shownOf(mesh) && solidOf(mesh) && mesh.geometry.type !== 'CircleGeometry' && mesh.geometry.type !== 'PlaneGeometry'
  const moved = (n: number): boolean => {
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); pose(n); f.room.updateMatrixWorld(true)
    let any = false
    meshes.forEach((mesh, i) => {
      const now = counts(mesh)
      if (now !== seen[i]) any = true
      else if (now && !any && !mesh.matrixWorld.equals(was[i]!)) {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
        const box = mesh.geometry.boundingBox!
        let bound = 0
        for (let c = 0; c < 8; c++) { a.set(c & 1 ? box.max.x : box.min.x, c & 2 ? box.max.y : box.min.y, c & 4 ? box.max.z : box.min.z); bound = Math.max(bound, b.copy(a).applyMatrix4(was[i]!).distanceTo(a.applyMatrix4(mesh.matrixWorld))) }
        if (bound >= least) {
          const p = mesh.geometry.getAttribute('position') as THREE.BufferAttribute
          for (let j = 0; j < p.count && !any; j++) { a.fromBufferAttribute(p, j); if (b.copy(a).applyMatrix4(was[i]!).distanceTo(a.applyMatrix4(mesh.matrixWorld)) >= least) any = true }
        }
      }
      seen[i] = now; was[i]!.copy(mesh.matrixWorld)
    })
    return any
  }
  const runs: [number, number][] = []
  moved(from)
  let still = 0
  for (let n = from + 1; n <= to + 1; n++) {
    if (n <= to && !moved(n)) still++
    else { if (still > 0) runs.push([n - still, n - 1]); still = 0 }
  }
  return runs
}
const stillAtTop = (low: (n: number) => number, from: number, to: number): number => {
  let most = 0, run = 0
  for (let n = from + 1; n <= to; n++) { if (low(n) > 100 && Math.abs(low(n) - low(n - 1)) < 0.01) run++; else run = 0; most = Math.max(most, run) }
  return most + 1
}

describe('the beating, round one: the machine of bars 9 to 12', () => {
  const one = roundOne(), S = ROUND_ONE.slam, hit = at(S.lands)
  const f = figure()
  const footAt = (n: number, name = 'foot.1'): ReturnType<typeof boxOf> => {
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
    one.pose(n, f.m as never)
    f.room.updateMatrixWorld(true)
    return boxOf(f.look.object.getObjectByName(name)!)
  }
  it('the foot of the slam gains height where it stood before it is carried over: while it is lower than 40 its middle is within 16 of its standing place', () => {
    const rest = footAt(at(S.rises))
    let far = 0, left = 0
    for (let n = at(S.rises) + 1; n < hit - 2; n++) {
      const b = footAt(n)
      if (!left && b.low > 3) left = n
      if (b.low < 40) far = Math.max(far, Math.hypot(b.x - rest.x, b.y - rest.y))
    }
    expect(far).toBeLessThan(16)
    expect(left).toBeGreaterThan(at(S.rises))
    expect(left).toBeLessThanOrEqual(at(S.rises) + 14)
  })
  it('from the beat the foot waits the hull leans over him and holds there, then sits back and down as the leg gathers: counting 4 a frame as moving it is still only in that hold and with the foot at its top, each 6 to 8 frames, with the head shut or parting', () => {
    const E = S.looks!, G = S.gathers!, tells = at(S.tells), gathers = tells + E.turns + E.holds, top = hit - 2 - S.hangs + 1
    for (const open of [false, true]) {
      GAPE.on = open
      try {
        const runs = stillRuns(f, (n) => one.pose(n, f.m as never), tells, hit - 2, 4)
        console.log(`PRINT head ${open ? 'parting' : 'shut'}: still under 4 a frame from ${tells + 1} to ${hit - 2}: ${runs.map((r) => `${r[0]} to ${r[1]} (${r[1] - r[0] + 1})`).join('; ')}`)
        expect(runs).toEqual([[tells + E.turns, gathers], [top + 1, hit - 2]])
        for (const r of runs) { expect(r[1] - r[0] + 1).toBeGreaterThanOrEqual(6); expect(r[1] - r[0] + 1).toBeLessThanOrEqual(8) }
      } finally { GAPE.on = false }
    }
    expect(one.stance(at(S.walks[1])).states?.tip).toBeUndefined()
    const dx = S.on.x - S.stand.x, dy = S.on.y - S.stand.y, far = Math.hypot(dx, dy), c = Math.cos((S.heading * Math.PI) / 180), k = Math.sin((S.heading * Math.PI) / 180)
    for (let n = tells + E.turns; n <= gathers; n++) {
      const tip = one.stance(n).states!.tip!
      expect(tip[0]).toBeCloseTo((E.over * (c * dx + k * dy)) / far, 9)
      expect(tip[1]).toBeCloseTo((E.over * (k * dx - c * dy)) / far, 9)
      expect(one.old(n)).toBeNull()
    }
    for (let n = gathers + 1; n <= at(S.rises); n++) {
      expect(one.stance(n).states!.tip![0]).toBeLessThan(one.stance(n - 1).states!.tip![0])
      expect(one.stance(n).states!.sag!).toBeGreaterThan(one.stance(n - 1).states!.sag ?? 0)
      expect(one.old(n)!).toBeGreaterThan(one.old(n - 1) ?? OLD.rear(0))
    }
    expect(one.old(at(S.rises))!).toBeCloseTo(OLD.rear(G.crouch), 9)
    const leant = one.stance(at(S.rises)).states!.tip!
    expect(leant[0]).toBeCloseTo(-G.back, 9)
    expect(Math.abs(leant[1])).toBeLessThan(1e-9)
  }, 120000)
  it('it stands at home through the press and on the stand of the slam from the beat the foot waits', () => {
    const home = one.stand(at(ROUND_ONE.press.dips))
    expect(home.x).toBe(ROUND_ONE.home.x); expect(home.y).toBe(ROUND_ONE.home.y)
    for (let n = at('10.1'); n <= at('11.4+'); n++) { const s = one.stand(n); expect(Math.hypot(s.x - S.stand.x, s.y - S.stand.y)).toBeLessThan(1e-9); expect((s.heading * 180) / Math.PI).toBeCloseTo(S.heading) }
  })
  it('the slam foot is down until its beat, rises through the beat before, hangs at its top no longer than the table says, and its sole is on his place on the beat of contact', () => {
    const rows: string[] = []
    for (let n = hit - 3; n <= hit + 1; n++) { const b = footAt(n); rows.push(`${n}: middle (${b.x.toFixed(0)},${b.y.toFixed(0)}) underside ${b.low.toFixed(0)}`) }
    const print = printOf(f.look.object.getObjectByName('foot.1')!), whole = footAt(hit)
    console.log(`PRINT slam, contact ${hit}, his place (${S.on.x},${S.on.y}): ${rows.join('; ')}; the print on the floor: middle (${print.x.toFixed(0)},${print.y.toFixed(0)}), ${print.wide.toFixed(0)} by ${print.tall.toFixed(0)}`)
    for (let n = at(S.walks[1]) + 2; n <= at(S.rises); n += 4) expect(footAt(n).low).toBeLessThan(3)
    const top = hit - 2 - S.hangs + 1
    let left = at(S.rises) + 1
    while (left < top && footAt(left).low <= 3) left++
    expect(left).toBeLessThanOrEqual(at(S.rises) + 14)
    for (let n = left + 1; n <= top; n++) expect(footAt(n).low).toBeGreaterThan(footAt(n - 1).low)
    const still = stillAtTop((n) => footAt(n).low, at(S.rises), hit)
    console.log(`PRINT slam: rises from ${at(S.rises)}, at its top from ${top}, still ${still} frames, falls from ${hit - 2}`)
    expect(still).toBeLessThanOrEqual(S.hangs)
    expect(footAt(hit - 2).low).toBeGreaterThan(100)
    expect(footAt(hit - 1).low).toBeGreaterThan(60)
    expect(whole.low).toBeLessThan(3)
    expect(Math.hypot(print.x - S.on.x, print.y - S.on.y)).toBeLessThan(10)
    for (let n = hit; n < at(S.lifts[0]); n++) expect(footAt(n).low).toBeLessThan(3)
    for (let n = at(S.lifts[1]); n <= at(S.sets[0]); n += 7) expect(Math.abs(footAt(n).low - S.waits!.high)).toBeLessThan(2)
    expect(footAt(at(S.sets[1])).low).toBeLessThan(3)
    for (const n of [at(S.walks[1]) + 2, at('10.1'), hit - 1, hit, hit + 1, at(S.lifts[0]), at(S.lifts[1]), at('11.2'), at(S.sets[1])]) for (const name of ['foot.0', 'foot.2', 'foot.3']) expect(footAt(n, name).low).toBeLessThan(3)
  })
  it('the button dips under him and stays down, the hull lamps rise, the lid leans in by steps, swings fastest round the beat of the fling and is shut two frames after; the edge told is the edge of the figure', () => {
    const Q = ROUND_ONE.press, dips = at(Q.dips), fling = at(Q.glass), shut = fling + Q.swing.length - 1
    const st = (n: number) => one.stance(n).states!
    expect(st(dips - 1).press).toBe(0); expect(st(dips - 1).glass).toBe(0); expect(st(dips - 1).lamps![2]).toBe(1)
    for (let n = dips + 2; n <= shut; n++) expect(st(n).press).toBe(1)
    for (let n = dips; n < shut; n++) expect(st(n + 1).glass!).toBeGreaterThanOrEqual(st(n).glass!)
    expect(st(fling - 1).glass).toBeCloseTo(Q.leans, 6)
    let stills = 0
    for (let n = dips; n < fling - 1; n++) if (st(n + 1).glass === st(n).glass) stills++
    expect(stills).toBeGreaterThanOrEqual(Q.steps - 1)
    const step = (n: number): number => st(n).glass! - st(n - 1).glass!
    for (let n = dips; n <= shut + 3; n++) if (n !== fling && n !== fling + 1) { expect(step(n)).toBeLessThan(step(fling)); expect(step(n)).toBeLessThan(step(fling + 1)) }
    expect(st(shut).glass).toBe(1)
    expect(st(fling - 1).lamps![2]!).toBeGreaterThan(st(dips + 5).lamps![2]!)
    expect(st(dips + 5).lamps![2]!).toBeGreaterThan(1)
    expect(st(shut + Q.over).lamps![2]).toBe(1)
    let pane: THREE.Mesh | null = null
    f.look.object.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.order === 60) pane = o as THREE.Mesh })
    const verts = (n: number, glass?: number): THREE.Vector3[] => {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
      const s = one.stance(n)
      act(n, f.m as never, glass === undefined ? s : { ...s, states: { ...s.states, glass } })
      f.room.updateMatrixWorld(true)
      const p = pane!.geometry.getAttribute('position'), out: THREE.Vector3[] = []
      for (let j = 0; j < p.count; j++) out.push(new THREE.Vector3().fromBufferAttribute(p as THREE.BufferAttribute, j).applyMatrix4(pane!.matrixWorld))
      return out
    }
    const open = verts(dips, 0), closed = verts(dips, 1), swept = open.map((a, j) => a.distanceTo(closed[j]!)), far = Math.max(...swept)
    const rows: string[] = []
    for (let n = dips - 1; n <= shut + 1; n++) {
      const e = new THREE.Vector3(), V = verts(n)
      let k = 0, x0 = 1e9, x1 = -1e9
      V.forEach((q, j) => { if (swept[j]! > 0.985 * far) { e.add(q); k++; x0 = Math.min(x0, q.x + 960); x1 = Math.max(x1, q.x + 960) } })
      e.divideScalar(k)
      const told = one.lid(n)
      expect(Math.hypot(e.x + 960 - told.edge.x, 540 - e.y - told.edge.y, e.z - told.edge.z)).toBeLessThan(1)
      expect(Math.abs(Math.min(told.ends[0].x, told.ends[1].x) - x0)).toBeLessThan(4)
      expect(Math.abs(Math.max(told.ends[0].x, told.ends[1].x) - x1)).toBeLessThan(4)
      rows.push(`${n}: shut ${told.shut.toFixed(2)} edge (${told.edge.x.toFixed(0)},${told.edge.y.toFixed(0)}) ${told.edge.z.toFixed(0)} up`)
    }
    console.log(`PRINT lid, its edge runs along the page's width from ${one.lid(fling).ends[1].x.toFixed(0)} to ${one.lid(fling).ends[0].x.toFixed(0)}: ${rows.join('; ')}`)
  })
  it('no foot stands in the plate of a pillar from the stand of the slam to the shot', () => {
    const plates = [[185, 372], [577, 352], [157, 712], [563, 925], [1384, 352], [1775, 373], [1397, 722], [1802, 712]] as const
    const w = new THREE.Vector3()
    for (let n = at(S.walks[1]); n <= at(ROUND_ONE.cannon.up); n += 3) {
      footAt(n)
      for (const name of ['foot.0', 'foot.1', 'foot.2', 'foot.3']) {
        f.look.object.getObjectByName(name)!.getWorldPosition(w)
        for (const [px, py] of plates) expect(Math.max(Math.abs(w.x + 960 - px), Math.abs(540 - w.y - py))).toBeGreaterThan(38 + 20)
      }
    }
  })
  it('each rocket leaves the back on its beat, comes in on a straight line at one pace for its last frames with its light lit, and its nose is on its place on its contact; none is drawn on a frame after its contact', () => {
    const R = ROUND_ONE.rockets
    R.shots.forEach((shot, i) => {
      const lands = at(shot.lands), leaves = at(shot.leaves), pod = pointOf(one.stand(leaves), R.pod[0], R.pod[1], R.pod[2])
      const first = one.nose(i, leaves)!, last = one.nose(i, lands)!
      expect(Math.hypot(first.x - pod.x, first.y - pod.y, first.z - pod.z)).toBeLessThan(1e-9)
      expect(Math.hypot(last.x - shot.on.x, last.y - shot.on.y, last.z - (shot.on.z ?? 0))).toBeLessThan(1e-9)
      expect(one.nose(i, lands - R.down - 1)).toBeNull()
      const sink = (shot.high - (shot.on.z ?? 0)) / R.down
      for (let n = lands - R.down + 1; n <= lands; n++) {
        const a = one.nose(i, n - 1)!, b = one.nose(i, n)!
        expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(R.pace, 6)
        expect(a.z - b.z).toBeCloseTo(sink, 6)
        expect((((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI) + 360) % 360).toBeCloseTo(shot.heading, 6)
      }
      for (let n = lands - R.down; n <= lands + (shot.ends?.frames ?? 0); n++) {
        const p = one.nose(i, n)!
        expect(one.fire(n).filter((x) => x.kind === 'glow' && Math.hypot(x.at.x - p.x, x.at.y - p.y, x.at.z - p.z) < 1e-6).length).toBe(1)
        expect(one.fire(n).filter((x) => x.kind === 'bar').length).toBeGreaterThanOrEqual(5)
      }
      expect(shot.ends).toBeUndefined()
      const end = lands + (shot.ends?.frames ?? 0)
      if (shot.ends) { const p = one.nose(i, end)!; expect(Math.hypot(p.x - shot.ends.x, p.y - shot.ends.y, p.z)).toBeLessThan(1e-9); for (let n = lands + 1; n <= end; n++) expect(one.nose(i, n)!.z).toBeLessThan(one.nose(i, n - 1)!.z) }
      expect(one.nose(i, end + 1)).toBeNull()
      const rows: string[] = []
      for (const n of [lands - R.down, lands - 2, lands - 1, lands, ...(shot.ends ? [end] : [])]) { const p = one.nose(i, n)!; rows.push(`${n}: (${p.x.toFixed(0)},${p.y.toFixed(0)}) ${p.z.toFixed(0)} up`) }
      console.log(`PRINT rocket ${i + 1}, leaves ${leaves} from (${pod.x.toFixed(0)},${pod.y.toFixed(0)}) ${pod.z.toFixed(0)} up, contact ${lands}: ${rows.join('; ')}; none after ${end}`)
    })
    for (let n = at('9.1'); n < at(R.shots[0]!.leaves); n++) expect(one.fire(n).length).toBe(0)
    for (let n = at(R.shots[2]!.lands) + (R.shots[2]!.ends?.frames ?? 0) + 1; n <= at('13.1'); n++) expect(one.fire(n).length).toBe(0)
    for (let n = at('9.1'); n <= at('13.1'); n++) expect(one.fire(n).filter((x) => x.kind === 'ring' || x.kind === 'ball').length).toBe(0)
  })
  it('it walks down the line of the cannon, turns onto it in steps with the hatch shut, then the cannon comes up', () => {
    const T = ROUND_ONE.turn, deg = (n: number): number => (one.stand(n).heading * 180) / Math.PI
    expect(deg(at(T.from))).toBeCloseTo(ROUND_ONE.slam.heading, 1)
    expect(deg(at(T.until))).toBeCloseTo(T.heading, 1)
    const end = one.stand(at(T.walks[1]))
    expect(Math.hypot(end.x - T.to.x, end.y - T.to.y)).toBeLessThan(1e-6)
    const line = (Math.atan2(352 - T.to.y, 577 - T.to.x) * 180) / Math.PI + 360
    expect(Math.abs(line - T.heading)).toBeLessThan(0.6)
    let still = 0
    for (let n = at(T.from); n < at(T.until); n++) if (one.stand(n + 1).heading === one.stand(n).heading) still++
    expect(still).toBeGreaterThanOrEqual(T.steps - 1)
    for (let n = at('9.1'); n < at(ROUND_ONE.cannon.opens); n++) { expect(one.stance(n).turret).toBe(0); expect(one.stance(n).big).toBeNull() }
    expect(one.stance(at(ROUND_ONE.cannon.up)).turret).toBeCloseTo(1, 2)
    expect(one.stance(at(ROUND_ONE.cannon.fires) - 1).big!.firedAt).toBeNull()
  })
  it('the lamps of the legs and the eye rise through the wait and are at rest from the strike', () => {
    const lamp = (n: number): number => one.stance(n).states!.lamps![0]!
    expect(lamp(at(S.tells))).toBeCloseTo(1, 2)
    expect(lamp(hit - 1)).toBeGreaterThan(lamp(hit - 30))
    expect(lamp(hit)).toBeCloseTo(ROUND_ONE.tell.lamps, 1)
    expect(lamp(hit + 1)).toBe(1)
    expect(one.stance(hit + 1).states!.eye).toBe(1)
  })
  it('the cannon fires on its beat: the body is thrown back along the gun on that frame and is home again, the feet give under 10, and no bar of its own is asked', () => {
    const C = ROUND_ONE.cannon, shot = at(C.fires), body = f.look.object.getObjectByName('boss-button')!.parent!
    const gun = body.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX')!
    const seen = (n: number): { fore: number; up: number; hull: number; feet: number[][] } => {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
      one.pose(n, f.m as never)
      f.room.updateMatrixWorld(true)
      const s = one.stand(n), c = Math.cos(s.heading), k = Math.sin(s.heading)
      const along = (p: THREE.Vector3): number => (p.x + 960 - s.x) * c + (540 - p.y - s.y) * k
      let far = -1e9
      const pts: [number, number][] = []
      gun.traverse((o) => {
        const mesh = o as THREE.Mesh, p = mesh.isMesh ? mesh.geometry.getAttribute('position') : null
        if (!p) return
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(mesh.matrixWorld); const a = along(v); pts.push([a, v.z]); far = Math.max(far, a) }
      })
      const tip = pts.filter((q) => q[0] > far - 2).map((q) => q[1])
      const feet = [0, 1, 2, 3].map((i) => { f.look.object.getObjectByName(`foot.${i}`)!.getWorldPosition(v); return [v.x, v.y, v.z] })
      return { fore: far, up: (Math.min(...tip) + Math.max(...tip)) / 2, hull: along(body.getWorldPosition(new THREE.Vector3())), feet }
    }
    const before = seen(shot - 1), on = seen(shot), after = seen(shot + 30)
    expect(one.muzzle(shot - 1)).toBeNull()
    expect(before.hull - on.hull).toBeGreaterThan(20)
    expect(Math.abs(after.hull - before.hull)).toBeLessThan(1)
    for (let n = shot; n <= shot + 40; n++) {
      const now = seen(n), s = one.stand(n), m = one.muzzle(n)!
      const fore = (m.x - s.x) * Math.cos(s.heading) + (m.y - s.y) * Math.sin(s.heading)
      expect(Math.abs(fore - now.fore), `the mouth along the gun on ${n}`).toBeLessThan(2.5)
      expect(Math.abs(m.z! - now.up), `the mouth's height on ${n}`).toBeLessThan(n === shot ? 4.5 : 2.5)
      for (let i = 0; i < 4; i++) expect(Math.hypot(now.feet[i]![0]! - before.feet[i]![0]!, now.feet[i]![1]! - before.feet[i]![1]!, now.feet[i]![2]! - before.feet[i]![2]!), `foot ${i} on ${n}`).toBeLessThan(10)
      const big = one.stance(n).big!
      expect(Math.hypot(big.x1 - big.x0, big.y1 - big.y0)).toBeLessThan(1)
      expect(big.firedAt).not.toBeNull()
    }
    expect(one.stance(shot - 1).big!.firedAt).toBeNull()
    expect(one.stand(shot + 20)).toEqual(one.stand(shot - 1))
  })
  it('its own two parts draw it with no folder asked: the hull stands where the function says and the fire shows only while a rocket flies', () => {
    const list: Parameters<typeof one.draw>[1] = []
    one.draw(atOf(at('11.1') + 4), list)
    expect(list.map((x) => x.part)).toEqual(Object.keys(parts))
    expect(one.parts).toBe(parts)
    const ctx = { light: () => undefined } as never
    const [hullShape, fireShape] = list as [typeof list[number], typeof list[number]]
    const hullPart = parts[hullShape.part!]!, firePart = parts[fireShape.part!]!
    const o = hullPart.make(hullShape, ctx), fl = firePart.make(fireShape, ctx)
    hullPart.pose!(o, hullShape, ctx); firePart.pose!(fl, fireShape, ctx)
    o.updateMatrixWorld(true)
    const w = new THREE.Vector3(), m = o.userData.machine as { look: { object: THREE.Object3D } }
    m.look.object.getObjectByName('foot.0')!.getWorldPosition(w)
    const own = new THREE.Vector3()
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(at('11.1') + 4, f.m as never); f.room.updateMatrixWorld(true)
    f.look.object.getObjectByName('foot.0')!.getWorldPosition(own)
    expect(w.distanceTo(own)).toBeLessThan(1e-6)
    expect(fl.children.filter((k) => k.visible).length).toBeGreaterThan(0)
    const still: typeof list = []
    one.draw(atOf(at('10.3')), still)
    firePart.pose!(fl, still[1]!, ctx)
    expect(fl.children.filter((k) => k.visible).length).toBe(0)
    hullPart.drop?.(o); firePart.drop?.(fl)
  })
  it('any pose of the new count is drawn on the same body: the part poses by the pose whose draw came last, and with no fire given none shows', () => {
    const calls: number[] = []
    const other = bound53((n, m) => { calls.push(n); act(n, m, { x: 700, y: 500, heading: 0 }) })
    const list: Parameters<typeof one.draw>[1] = []
    other(atOf(1234), list)
    expect(list.map((x) => x.part)).toEqual(Object.keys(parts))
    const ctx = { light: () => undefined } as never
    const hullPart = parts[list[0]!.part!]!, firePart = parts[list[1]!.part!]!
    const o = hullPart.make(list[0]!, ctx), fl = firePart.make(list[1]!, ctx)
    hullPart.pose!(o, list[0]!, ctx); firePart.pose!(fl, list[1]!, ctx)
    expect(calls).toEqual([1234])
    expect(fl.children.filter((k) => k.visible).length).toBe(0)
    const back: typeof list = []
    one.draw(atOf(at('11.1') + 4), back)
    hullPart.pose!(o, back[0]!, ctx)
    expect(calls).toEqual([1234])
    hullPart.drop?.(o); firePart.drop?.(fl)
  })
})

describe('the beating, round one: what moves the hull where it stands', () => {
  const one = roundOne(), S = ROUND_ONE.slam, Q = ROUND_ONE.press, R = ROUND_ONE.rockets, T = ROUND_ONE.turn
  const f = figure()
  const leant = (n: number): { fore: number; sag: number } | null => { const s = one.stance(n).states; return s?.tip ? { fore: s.tip[0], sag: s.sag ?? 0 } : null }
  it('each rocket kicks the hull on the frame it leaves: tail down and sunk most on that frame, less on each frame after, level again when the frames of the kick are over', () => {
    const [back, sinks, frames] = R.kicks!
    for (const shot of R.shots) {
      const n = at(shot.leaves)
      expect(leant(n - 1)).toBeNull()
      expect(leant(n)!.fore).toBeCloseTo(-back, 6)
      expect(leant(n)!.sag).toBeCloseTo(sinks, 6)
      for (let k = 1; k < frames; k++) { expect(leant(n + k)!.fore).toBeGreaterThan(leant(n + k - 1)!.fore); expect(leant(n + k)!.sag).toBeLessThan(leant(n + k - 1)!.sag) }
      expect(leant(n + frames)).toBeNull()
    }
  })
  it('each rocket shoves the hull away from where it lands, most on the frame its nose is on its place, and the hull is level again when the frames of the shove are over', () => {
    const [leans, frames] = R.shoves!
    R.shots.forEach((shot) => {
      const n = at(shot.lands), p = one.stand(n), tip = one.stance(n).states!.tip!
      const ex = shot.on.x - p.x, ey = shot.on.y - p.y, far = Math.hypot(ex, ey), c = Math.cos(p.heading), k = Math.sin(p.heading)
      expect(leant(n - 1)).toBeNull()
      expect(Math.hypot(tip[0], tip[1])).toBeCloseTo(leans, 6)
      expect((tip[0] * (c * ex + k * ey) + tip[1] * (k * ex - c * ey)) / far).toBeCloseTo(-leans, 6)
      for (let j = 1; j < frames; j++) { const t = one.stance(n + j).states!.tip!, u = one.stance(n + j - 1).states!.tip!; expect(Math.hypot(t[0], t[1])).toBeLessThan(Math.hypot(u[0], u[1])) }
      expect(leant(n + frames)).toBeNull()
    })
  })
  it('under the sole the hull bears down on him in steps from the blow to the lift, never easing, and the foot grinds: it turns about its own upright on its place, one way and then the other on the same steps, a corner of it and a point of the hull moving 4 or more on a frame of every step; counting 4 a frame as moving nothing rests longer than 8; foot and hull are straight again when the foot is up', () => {
    const hit = at(S.lands), lift = at(S.lifts[0]), B = S.bears!, each = (lift - hit) / B.steps
    const sole = f.look.object.getObjectByName(B.foot!)!
    const posed = (n: number): void => { f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(n, f.m as never); f.room.updateMatrixWorld(true) }
    const set = (n: number): { at: THREE.Vector3; up: THREE.Vector3; toe: THREE.Vector3; m: THREE.Matrix4 } => { posed(n); return { at: new THREE.Vector3().setFromMatrixPosition(sole.matrixWorld), up: new THREE.Vector3(0, 0, 1).transformDirection(sole.matrixWorld), toe: new THREE.Vector3(1, 0, 0).transformDirection(sole.matrixWorld), m: sole.matrixWorld.clone() } }
    expect(leant(hit)).toBeNull()
    expect(one.stance(hit).grinds).toBeUndefined()
    let rises = 0, held = 0, longest = 0
    for (let n = hit + 1; n <= lift; n++) {
      const d = leant(n)!.sag - (leant(n - 1)?.sag ?? 0)
      expect(d).toBeGreaterThanOrEqual(-1e-9)
      if (d > 0.05) { if (held > 0 || n === hit + 1) rises++; held = 0 } else { held++; longest = Math.max(longest, held) }
    }
    expect(rises).toBe(B.steps)
    expect(longest).toBeLessThanOrEqual(8)
    expect(leant(lift)!.sag).toBeCloseTo(B.sinks, 6)
    const a = set(hit), ends: number[] = []
    for (let i = 1; i <= B.steps; i++) {
      const n = Math.floor(hit + i * each), k = set(n), turn = one.stance(n).grinds!.turn
      expect(k.at.distanceTo(a.at)).toBeLessThan(1e-6)
      expect(k.up.distanceTo(a.up)).toBeLessThan(1e-9)
      expect((Math.acos(Math.min(1, k.toe.dot(a.toe))) * 180) / Math.PI).toBeCloseTo((B.twists! * 180) / Math.PI, 3)
      expect(turn).toBeCloseTo(i % 2 ? B.twists! : -B.twists!, 6)
      ends.push(Math.round((turn * 180) / Math.PI))
    }
    const steps: number[][] = Array.from({ length: B.steps }, () => [0, 0])
    const corner = new THREE.Vector3(), was = new THREE.Vector3(), now = new THREE.Vector3()
    const far = (o: THREE.Object3D, before: Map<THREE.Mesh, THREE.Matrix4>): number => {
      let most = 0
      o.traverse((q) => { const mesh = q as THREE.Mesh; if (!mesh.isMesh || !shownOf(mesh) || !solidOf(mesh)) return; const old = before.get(mesh); if (old) { if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox(); const box = mesh.geometry.boundingBox!; for (let c = 0; c < 8; c++) { corner.set(c & 1 ? box.max.x : box.min.x, c & 2 ? box.max.y : box.min.y, c & 4 ? box.max.z : box.min.z); most = Math.max(most, was.copy(corner).applyMatrix4(old).distanceTo(now.copy(corner).applyMatrix4(mesh.matrixWorld))) } } before.set(mesh, mesh.matrixWorld.clone()) })
      return most
    }
    const body = f.look.object.getObjectByName('boss-button')!.parent!, feet = new Map<THREE.Mesh, THREE.Matrix4>(), hulls = new Map<THREE.Mesh, THREE.Matrix4>()
    posed(hit); far(sole, feet); far(body, hulls)
    for (let n = hit + 1; n <= lift; n++) {
      posed(n)
      const i = Math.min(B.steps - 1, Math.floor((n - hit - 1e-9) / each)), row = steps[i]!
      row[0] = Math.max(row[0]!, far(sole, feet)); row[1] = Math.max(row[1]!, far(body, hulls))
    }
    console.log(`PRINT the grind, ${hit + 1} to ${lift}: the foot's turn at the end of each step, degrees: ${ends.join(', ')}; most a corner of the foot moves in a frame of each step: ${steps.map((r) => r[0]!.toFixed(1)).join(', ')}; most a corner of the hull: ${steps.map((r) => r[1]!.toFixed(1)).join(', ')}`)
    for (const row of steps) { expect(row[0]!).toBeGreaterThanOrEqual(4); expect(row[1]!).toBeGreaterThanOrEqual(4) }
    const rests = stillRuns(f, (n) => one.pose(n, f.m as never), hit, lift, 4)
    console.log(`PRINT still under 4 a frame from ${hit + 1} to ${lift}: ${rests.map((r) => `${r[0]} to ${r[1]} (${r[1] - r[0] + 1})`).join('; ')}`)
    for (const r of rests) expect(r[1] - r[0] + 1).toBeLessThanOrEqual(8)
    const alone = set(lift - 9).m
    posed(hit); posed(lift - 9)
    expect(sole.matrixWorld.equals(alone)).toBe(true)
    expect(leant(at(S.lifts[1]))).toBeNull()
    expect(one.stance(at(S.lifts[1])).grinds).toBeUndefined()
    expect(roundOne({ lay: { ...ROUND_ONE, slam: { ...S, bears: { ...B, twists: undefined } } } }).stance(lift).grinds).toBeUndefined()
  })
  it('the lifted foot waits at a height at which every leg reaches: from the blow until the foot is down again every shin ends on its ankle, and on the frame it starts down no solid corner of the machine jumps; at the top of the rise it was made from the far hind shin stands off its ankle', () => {
    const hit = at(S.lands), down = at(S.sets[0]), last = at(S.sets[1]), W = S.waits!
    const part = (name: string): THREE.Object3D => f.look.object.getObjectByName(name)!
    const end = new THREE.Vector3(), ankle = new THREE.Vector3()
    const off = (i: number): number => {
      const foot = part(`foot.${i}`)
      end.set(LEG.b, 0, 0).applyMatrix4(part(`shin.${i}`).matrixWorld)
      return end.distanceTo(ankle.copy(foot.position).setZ(foot.position.z + LEG.ankle).applyMatrix4(foot.parent!.matrixWorld))
    }
    let most = 0, late = 0
    for (let n = hit; n <= last; n++) {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(n, f.m as never); f.room.updateMatrixWorld(true)
      for (let i = 0; i < 4; i++) { const d = off(i); if (n < down) most = Math.max(most, d); else late = Math.max(late, d) }
    }
    expect(most).toBeLessThan(0.5)
    expect(late).toBeLessThan(6)
    expect(W.high).toBeLessThan(SLAM_FOOT.top)
    const tall = roundOne({ lay: { ...ROUND_ONE, slam: { ...S, waits: undefined } } })
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); tall.pose(down - 1, f.m as never); f.room.updateMatrixWorld(true)
    const far = off(3)
    console.log(`PRINT ${hit} to ${down - 1}: the most a shin's end stands off its ankle ${most.toFixed(2)}, ${down} to ${last} as the legs come to the calm stand ${late.toFixed(1)}; with the foot waiting at the top of the rise the far hind shin stands off ${far.toFixed(1)}`)
    expect(far).toBeGreaterThan(10)
    expect(stillRuns(f, (n) => one.pose(n, f.m as never), down - 2, down, 4)).toEqual([[down - 1, down]])
  })
  it('as the slam foot rises the hull rears back onto its hind legs, never easing, whole from the top of the rise through the fall and level on the blow: every shin ends on its ankle on every frame from the rise to the blow, and before the fall the knee of the hind leg on the side of the foot never turns 6 degrees or more in a frame', () => {
    const up = at(S.rises), hit = at(S.lands), G = S.gives!, free = up
    const end = new THREE.Vector3(), ankle = new THREE.Vector3(), a = new THREE.Quaternion(), b = new THREE.Quaternion()
    const part = (name: string): THREE.Object3D => f.look.object.getObjectByName(name)!
    let was: number | null = null
    for (let n = up; n <= hit; n++) {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(n, f.m as never); f.room.updateMatrixWorld(true)
      for (let i = 0; i < 4; i++) {
        const foot = part(`foot.${i}`)
        end.set(LEG.b, 0, 0).applyMatrix4(part(`shin.${i}`).matrixWorld)
        ankle.copy(foot.position).setZ(foot.position.z + LEG.ankle).applyMatrix4(foot.parent!.matrixWorld)
        expect(end.distanceTo(ankle)).toBeLessThan(0.5)
      }
      part('thigh.3').getWorldQuaternion(a); part('shin.3').getWorldQuaternion(b)
      const bend = (a.angleTo(b) * 180) / Math.PI
      if (was !== null && one.old(n)! <= OLD.rear(1)) expect(Math.abs(bend - was)).toBeLessThan(6)
      was = bend
      if (n > free && n < hit) expect(leant(n)!.fore).toBeLessThanOrEqual((leant(n - 1)?.fore ?? 0) + 1e-9)
      if (n < hit && one.old(n)! >= OLD.rear(1)) expect(leant(n)!.fore).toBeCloseTo(-G[0], 6)
    }
    expect(leant(hit)).toBeNull()
  })
  it('the head parts only with its switch on: off, every stance of the round is the one of a table without the row; on, it opens from the frame the leg gathers over the frames of the row, is whole to the frame before the blow, is shut again within the frames of the row after it, and the hull tips as it does with the head shut', () => {
    const A = S.gapes!, starts = at(S.tells) + S.looks!.turns + S.looks!.holds, hit = at(S.lands), from = at('9.1'), to = at('21.1') - 1
    const bare = roundOne({ lay: { ...ROUND_ONE, slam: { ...S, gapes: undefined } } })
    const all = (r: ReturnType<typeof roundOne>): string => { const h = createHash('sha256'); for (let n = from; n <= to; n++) h.update(JSON.stringify(r.stance(n))); return h.digest('hex') }
    expect(GAPE.on).toBe(false)
    const off = all(one), none = all(bare)
    expect(off).toBe(none)
    for (let n = from; n <= to; n++) expect(one.stance(n).states?.roar).toBeUndefined()
    GAPE.on = true
    try {
      const on = all(one)
      console.log(`PRINT stances ${from} to ${to}, sha256 first 16: switch off ${off.slice(0, 16)}, table without the row ${none.slice(0, 16)}, switch on ${on.slice(0, 16)}`)
      expect(on).not.toBe(off)
      expect(all(bare)).toBe(none)
      for (let n = from; n <= to; n++) {
        const wide = one.stance(n).states?.roar ?? 0
        if (n <= starts || n >= hit + A.shuts - 1) { expect(wide).toBe(0); expect(JSON.stringify(one.stance(n))).toBe(JSON.stringify(bare.stance(n))); continue }
        if (n < hit) expect(wide).toBeCloseTo(Math.min(1, (n - starts) / A.over), 9)
        else expect(wide).toBeCloseTo(1 - (n - hit + 1) / A.shuts, 9)
        const tip = one.stance(n).states!.tip!, shut = bare.stance(n).states?.tip ?? [0, 0]
        expect(tip[0] + ROARS.bow * wide).toBeCloseTo(shut[0], 9)
        expect(tip[1]).toBeCloseTo(shut[1], 9)
      }
      expect(starts + A.over).toBeLessThan(hit)
      expect(one.stance(hit - 1).states!.roar).toBe(1)
    } finally { GAPE.on = false }
  })
  it.skipIf(!lensOf)('with the head parting, from two frames after it is whole to the frame before the blow, no solid part of the machine lies between the lens and any of 65 points spread over the face of the cap, and the cap is turned toward the lens', () => {
    const A = S.gapes!, starts = at(S.tells) + S.looks!.turns + S.looks!.holds, hit = at(S.lands)
    const cap = f.look.object.getObjectByName('boss-button')!
    const under = (o: THREE.Object3D): boolean => { let k: THREE.Object3D | null = o; while (k) { if (k === cap) return true; k = k.parent } return false }
    const ray = new THREE.Raycaster(), rows: string[] = []
    const hidden = (n: number): number => {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(n, f.m as never); f.room.updateMatrixWorld(true)
      const eye = new THREE.Vector3(...lensOf!(n)!.eye), list: THREE.Mesh[] = []
      f.look.object.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh && shownOf(o) && solidOf(mesh) && !under(o) && mesh.geometry.type !== 'CircleGeometry' && mesh.geometry.type !== 'PlaneGeometry') list.push(mesh) })
      const up = new THREE.Vector3(0, 0, 1).transformDirection(cap.matrixWorld), mid = new THREE.Vector3(0, 0, BTN.tall).applyMatrix4(cap.matrixWorld)
      expect(up.dot(eye.clone().sub(mid).normalize())).toBeGreaterThan(0)
      let hid = 0
      for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) {
        const p = new THREE.Vector3(BTN.w * 0.9 * ((i + 0.5) / 13 - 0.5), BTN.h * 0.8 * ((j + 0.5) / 5 - 0.5), BTN.tall + 1.5).applyMatrix4(cap.matrixWorld)
        const dir = p.clone().sub(eye), far = dir.length()
        ray.set(eye, dir.normalize()); ray.far = far - 1
        if (ray.intersectObjects(list, false).length > 0) hid++
      }
      return hid
    }
    for (let n = starts + A.over + 2; n < hit; n++) rows.push(`${n}: ${hidden(n)}`)
    GAPE.on = true; BARES.on = true
    try {
      const open: string[] = []
      for (let n = starts + A.over + 2; n < hit; n++) { const hid = hidden(n); open.push(`${n}: ${hid}`); expect(hid).toBe(0) }
      console.log(`PRINT points of 65 on the cap's face hidden from the lens, head shut: ${rows.join('; ')}\nPRINT the same, head parting: ${open.join('; ')}`)
    } finally { GAPE.on = false; BARES.on = false }
  }, 120000)
  it.skipIf(!lensOf)('with the head parting and the body tipping over its feet by the row `bares`, no point of 65 on the face of the cap is hidden from the lens from two frames before the head is whole to the frame before the blow; the tip is 5 degrees or less and no frame of it steps more than 2 degrees; off, every stance is the one of a table without the row; on, stances differ only from the first frame of the tip to the frame before the blow, and no foot that stands on the floor moves', () => {
    const A = S.gapes!, B = S.bares!, starts = at(S.tells) + S.looks!.turns + S.looks!.holds, hit = at(S.lands), from = at('9.1'), to = at('21.1') - 1, first = hit - B.leads - B.over + 1
    const DEG = 180 / Math.PI, cap = f.look.object.getObjectByName('boss-button')!
    const under = (o: THREE.Object3D): boolean => { let k: THREE.Object3D | null = o; while (k) { if (k === cap) return true; k = k.parent } return false }
    const ray = new THREE.Raycaster()
    const hidden = (n: number): number => {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(n, f.m as never); f.room.updateMatrixWorld(true)
      const eye = new THREE.Vector3(...lensOf!(n)!.eye), list: THREE.Mesh[] = []
      f.look.object.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh && shownOf(o) && solidOf(mesh) && !under(o) && mesh.geometry.type !== 'CircleGeometry' && mesh.geometry.type !== 'PlaneGeometry') list.push(mesh) })
      let hid = 0
      for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) {
        const p = new THREE.Vector3(BTN.w * 0.9 * ((i + 0.5) / 13 - 0.5), BTN.h * 0.8 * ((j + 0.5) / 5 - 0.5), BTN.tall + 1.5).applyMatrix4(cap.matrixWorld)
        const dir = p.clone().sub(eye), far = dir.length()
        ray.set(eye, dir.normalize()); ray.far = far - 1
        if (ray.intersectObjects(list, false).length > 0) hid++
      }
      return hid
    }
    const feet = (n: number): { x: number; y: number; z: number }[] => {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(n, f.m as never); f.room.updateMatrixWorld(true)
      return [0, 1, 2, 3].map((i) => { const q = f.look.object.getObjectByName(`foot.${i}`)!.getWorldPosition(new THREE.Vector3()); return { x: q.x, y: q.y, z: q.z } })
    }
    const all = (r: ReturnType<typeof roundOne>): string => { const h = createHash('sha256'); for (let n = from; n <= to; n++) h.update(JSON.stringify(r.stance(n))); return h.digest('hex') }
    const bare = roundOne({ lay: { ...ROUND_ONE, slam: { ...S, bares: undefined } } })
    expect(BARES.on).toBe(false)
    expect(all(one)).toBe(all(bare))
    expect(Math.hypot(B.tip[0], B.tip[1]) * DEG).toBeLessThanOrEqual(5)
    const stood = new Map<number, { x: number; y: number; z: number }[]>()
    for (let n = first - 1; n <= hit; n++) stood.set(n, feet(n))
    GAPE.on = true
    const parted = new Map<number, string>()
    for (let n = from; n <= to; n++) parted.set(n, JSON.stringify(one.stance(n)))
    BARES.on = true
    try {
      const rows: string[] = [], differ: number[] = []
      let was: readonly [number, number] = [0, 0], most = 0
      for (let n = from; n <= to; n++) {
        const now = JSON.stringify(one.stance(n))
        if (now !== parted.get(n)) differ.push(n)
        if (n < first || n >= hit) { expect(now).toBe(parted.get(n)); continue }
        const tip = one.stance(n).states!.tip!, plain = JSON.parse(parted.get(n)!).states.tip as [number, number], added: readonly [number, number] = [tip[0] - plain[0], tip[1] - plain[1]]
        expect(Math.hypot(added[0], added[1]) * DEG).toBeLessThanOrEqual(5)
        most = Math.max(most, Math.hypot(added[0] - was[0], added[1] - was[1]) * DEG)
        was = added
      }
      most = Math.max(most, Math.hypot(was[0], was[1]) * DEG)
      expect(most).toBeLessThanOrEqual(2)
      expect(differ[0]).toBe(first)
      expect(differ[differ.length - 1]).toBe(hit - 1)
      for (let n = starts + A.over - 2; n < hit; n++) { const hid = hidden(n); rows.push(`${n}: ${hid}`); expect(hid).toBe(0) }
      const moved: string[] = []
      for (let n = first - 1; n <= hit; n++) feet(n).forEach((q, i) => { const o = stood.get(n)![i]!, d = Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z); if (d > 1e-6) moved.push(`${n} foot.${i} ${d.toFixed(2)} (${o.z.toFixed(0)} up)`); if (o.z < 40) expect(d).toBeLessThan(1e-6) })
      console.log(`PRINT the tip ${(Math.hypot(B.tip[0], B.tip[1]) * DEG).toFixed(2)} degrees, its largest step ${most.toFixed(2)} degrees a frame, stances differ on ${differ[0]} to ${differ[differ.length - 1]} (${differ.length})\nPRINT points of 65 hidden, head parting and body tipped: ${rows.join('; ')}\nPRINT feet moved by the tip: ${moved.join('; ') || 'none'}`)
    } finally { GAPE.on = false; BARES.on = false }
  }, 120000)
  it('while he leaps in and hangs over it the hull leans after him in steps, toward each place of its row in turn, whole within the moving share of a step, standing where it stood; it is never at rest longer than 8 frames from the first beat of the bar to the swing of the lid, and it is level again before the press; with the row left out no frame of it leans', () => {
    const H = Q.hunts!, a = at(H.from), each = (at(H.until) - a) / H.leans.length, home = one.stand(a)
    const tip = (n: number): readonly [number, number] => one.stance(n).states?.tip ?? [0, 0]
    H.leans.forEach((row, i) => {
      const n = a + Math.ceil(i * each + each * H.moves), [fore, left] = tip(n), c = Math.cos(home.heading), k = Math.sin(home.heading)
      expect(Math.hypot(fore, left)).toBeCloseTo(row[2], 6)
      if (row[2] > 0) {
        const dx = row[0] - home.x, dy = row[1] - home.y, far = Math.hypot(dx, dy)
        expect((fore * (c * dx + k * dy) + left * (k * dx - c * dy)) / far).toBeCloseTo(row[2], 6)
        expect(tip(a + Math.floor((i + 1) * each))).toEqual(tip(n))
      }
    })
    expect(H.leans[H.leans.length - 1]![2]).toBe(0)
    const level = a + Math.ceil((H.leans.length - 1) * each + each * H.moves)
    expect(level).toBeLessThan(at(Q.dips) - 2)
    for (let n = a; n <= at(Q.glass); n++) { const s = one.stand(n); expect(Math.hypot(s.x - home.x, s.y - home.y)).toBe(0); expect(s.heading).toBe(home.heading) }
    const rests = stillRuns(f, (n) => one.pose(n, f.m as never), a, at(Q.glass), 4)
    const longest = rests.reduce((q, r) => Math.max(q, r[1] - r[0] + 1), 0)
    console.log(`PRINT the hunt ${a} to ${at(H.until)}: level from ${level}; at rest by the bound of 4: ${rests.map((r) => `${r[0]} to ${r[1]}`).join('; ')}; the longest ${longest}`)
    expect(longest).toBeLessThanOrEqual(8)
    const plain = roundOne({ lay: { ...ROUND_ONE, press: { ...Q, hunts: undefined } } })
    for (let n = a; n <= at(Q.dips); n++) expect(plain.stance(n).states?.tip).toBeUndefined()
  })
  it('the hull rocks from the frame after the swing of the lid and on no frame between the end of its hunt and that one: tail down first, then nose down, then level', () => {
    const off = at(Q.glass) + Q.swing.length - 1, [back, , frames] = Q.rocks!, H = Q.hunts!
    for (let n = at(H.from) + Math.ceil(((H.leans.length - 1 + H.moves) * (at(H.until) - at(H.from))) / H.leans.length); n < off; n++) expect(leant(n)).toBeNull()
    expect(leant(off)!.fore).toBeCloseTo(-back, 6)
    let nose = 0
    for (let k = 1; k < frames; k++) nose = Math.max(nose, leant(off + k)!.fore)
    expect(nose).toBeGreaterThan(back / 8)
    expect(leant(off + frames)).toBeNull()
  })
  it('turned onto the line of the cannon it settles nose down onto its feet and is level again before the cannon is up', () => {
    const rows = T.squares!, low = rows.reduce((q, r) => (r[2] > q[2] ? r : q))
    expect(leant(at(rows[0]![0]))).toBeNull()
    expect(leant(at(low[0]))!.fore).toBeCloseTo(low[1], 6)
    expect(leant(at(low[0]))!.sag).toBeCloseTo(low[2], 6)
    expect(at(rows[rows.length - 1]![0])).toBeLessThan(at(ROUND_ONE.cannon.up))
    for (let n = at(rows[rows.length - 1]![0]); n <= at(ROUND_ONE.cannon.up); n++) expect(leant(n)).toBeNull()
  })
  it('on the walk in of bar 12 the machine is never at rest by the bound of 4 longer than 8 frames from its first step to the frame before the cannon opens, and the rest that ends there is shorter than 8', () => {
    const T = ROUND_ONE.turn, a = at(T.walks[0]), b = at(ROUND_ONE.cannon.opens) - 1
    const rests = stillRuns(f, (n) => one.pose(n, f.m as never), a, b, 4)
    const longest = rests.reduce((q, r) => Math.max(q, r[1] - r[0] + 1), 0), last = rests.find((r) => r[1] >= b - 1)
    console.log(`PRINT the walk in ${a} to ${b}: at rest by the bound of 4: ${rests.map((r) => `${r[0]} to ${r[1]}`).join('; ')}; the longest ${longest}`)
    expect(at(T.until)).toBe(b + 1)
    expect(longest).toBeLessThanOrEqual(8)
    expect(last ? last[1] - last[0] + 1 : 0).toBeLessThan(8)
  }, 120000)
  it('with no place of him handed in, the stretches on which no solid point of the machine moves 1 or more from the frame before for longer than 8 frames are the ones listed here and no others', () => {
    const rests = stillRuns(f, (n) => one.pose(n, f.m as never), at('9.1'), at('21.1') - 1, 1).filter((r) => r[1] - r[0] + 1 > 8)
    console.log('the machine at rest longer than 8 frames, first to last frame: ' + rests.map((r) => `${r[0]} to ${r[1]} (${r[1] - r[0] + 1})`).join('; '))
    expect(rests).toEqual([[673, 685], [705, 713], [719, 742], [748, 771], [777, 785], [935, 1200], [1316, 1343], [1382, 1403], [1513, 1528], [1533, 1542], [1547, 1571], [1576, 1751]])
  }, 120000)
})

describe('the beating, round one: the machine of bars 13 to 20', () => {
  const one = roundOne(), C = ROUND_ONE.cannon, P = ROUND_ONE.second, W = ROUND_ONE.swipe, A = ROUND_ONE.after, hit = at(P.lands), cut = at(W.cuts)
  const f = figure()
  const footAt = (n: number, name = 'foot.1'): ReturnType<typeof boxOf> => {
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
    one.pose(n, f.m as never)
    f.room.updateMatrixWorld(true)
    return boxOf(f.look.object.getObjectByName(name)!)
  }
  const deg = (n: number): number => (((one.stand(n).heading * 180) / Math.PI) % 360 + 360) % 360
  const pace = (n: number): number => { const a = one.stand(n - 1), b = one.stand(n); return Math.hypot(b.x - a.x, b.y - a.y) }
  const swipes = { x: W.stand.x, y: W.stand.y, heading: (W.heading * Math.PI) / 180 }
  it('the cannon stays out on the stand of the shot through the pin, folds on its beats and gives no mouth after', () => {
    const T = ROUND_ONE.turn
    for (let n = at(C.fires) + 30; n <= at(C.folds[0]); n += 5) { const s = one.stance(n); expect(s.turret).toBe(1); expect(Math.hypot(s.x - T.to.x, s.y - T.to.y)).toBeLessThan(1e-6); expect(one.muzzle(n - 1)).not.toBeNull() }
    expect(one.stance(at(C.folds[0]) + 5).turret!).toBeLessThan(1)
    for (let n = at(C.folds[1]); n <= at('21.1'); n += 9) { expect(one.stance(n).turret).toBe(0); expect(one.stance(n).big).toBeNull(); expect(one.muzzle(n)).toBeNull() }
  })
  it('it turns in steps and walks to its second stand, there before the stamp, never faster than 6 a frame', () => {
    const end = one.stand(at(P.walks[1]) + 1)
    expect(Math.hypot(end.x - P.stand.x, end.y - P.stand.y)).toBeLessThan(1e-6)
    expect(deg(at(P.until))).toBeCloseTo(P.heading, 1)
    let still = 0, fastest = 0
    for (let n = at(P.from); n < at(P.until); n++) if (one.stand(n + 1).heading === one.stand(n).heading) still++
    expect(still).toBeGreaterThanOrEqual(P.steps - 1)
    for (let n = at(P.walks[0]) + 1; n <= at(P.walks[1]); n++) fastest = Math.max(fastest, pace(n))
    console.log(`PRINT second stand (${P.stand.x},${P.stand.y}) heading ${P.heading}: fastest ${fastest.toFixed(2)} a frame`)
    expect(fastest).toBeLessThan(6)
    for (let n = at(P.walks[1]) + 2; n < at(W.walks[0]); n++) expect(pace(n)).toBe(0)
  })
  it('through the whole of round one its heading turns less than 6 degrees from one frame to the next, and the hull stands until the cannon is folded', () => {
    const turn = (n: number): number => Math.abs(((deg(n) - deg(n - 1) + 540) % 360) - 180)
    for (let n = at('9.1') + 1; n < at('21.1'); n++) expect(turn(n), `frame ${n}`).toBeLessThan(6)
    for (let n = at(C.folds[0]); n <= at(C.folds[1]); n++) expect(turn(n), `frame ${n}`).toBe(0)
    expect(turn(at(P.from) + 1)).toBeGreaterThan(0)
  })
  it('one forefoot is lifted and comes down on the beat of the stamp; then it rises, hangs at its top no longer than the table says, and its sole is down on the beat of the slam', () => {
    expect(footAt(at(P.stamps[1])).low).toBeGreaterThan(20)
    expect(footAt(at(P.stamps[2]) - 3).low).toBeGreaterThan(3)
    expect(footAt(at(P.stamps[2])).low).toBeLessThan(3)
    const rows: string[] = []
    for (let n = hit - 3; n <= hit + 1; n++) { const b = footAt(n); rows.push(`${n}: middle (${b.x.toFixed(0)},${b.y.toFixed(0)}) underside ${b.low.toFixed(0)}`) }
    const whole = footAt(hit), print = printOf(f.look.object.getObjectByName('foot.1')!)
    console.log(`PRINT second slam, contact ${hit}, the ring (${P.on.x},${P.on.y}): ${rows.join('; ')}; the print on the floor: middle (${print.x.toFixed(0)},${print.y.toFixed(0)}), ${print.wide.toFixed(0)} by ${print.tall.toFixed(0)}`)
    for (let n = at(P.stamps[2]); n <= at(P.rises); n += 4) expect(footAt(n).low).toBeLessThan(3)
    const top = hit - 2 - P.hangs + 1
    for (let n = at(P.rises) + 3; n <= top; n++) expect(footAt(n).low).toBeGreaterThan(footAt(n - 1).low)
    expect(stillAtTop((n) => footAt(n).low, at(P.rises), hit)).toBeLessThanOrEqual(P.hangs)
    expect(footAt(hit - 2).low).toBeGreaterThan(100)
    expect(footAt(hit - 1).low).toBeGreaterThan(60)
    expect(whole.low).toBeLessThan(3)
    expect(Math.hypot(print.x - P.on.x, print.y - P.on.y)).toBeLessThan(10)
    for (const n of [at('16.4'), hit - 1, hit, hit + 1, hit + 20]) for (const name of ['foot.0', 'foot.2', 'foot.3']) expect(footAt(n, name).low).toBeLessThan(3)
  })
  it('as the foot of the second slam rises the hull sits back so that every leg reaches: from the rise to the blow every shin ends on its ankle, the hull is level on the blow, and the slam foot falls through the same places as with the row left out, where the far hind shin stands off its ankle', () => {
    const up = at(P.rises), G = P.gives!
    const part = (name: string): THREE.Object3D => f.look.object.getObjectByName(name)!
    const end = new THREE.Vector3(), ankle = new THREE.Vector3()
    const off = (i: number): number => {
      const foot = part(`foot.${i}`)
      end.set(LEG.b, 0, 0).applyMatrix4(part(`shin.${i}`).matrixWorld)
      return end.distanceTo(ankle.copy(foot.position).setZ(foot.position.z + LEG.ankle).applyMatrix4(foot.parent!.matrixWorld))
    }
    const most = (r: ReturnType<typeof roundOne>): number => {
      let far = 0
      for (let n = up; n <= hit; n++) {
        f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); r.pose(n, f.m as never); f.room.updateMatrixWorld(true)
        for (let i = 0; i < 4; i++) far = Math.max(far, off(i))
      }
      return far
    }
    const level = roundOne({ lay: { ...ROUND_ONE, second: { ...P, gives: undefined } } })
    const short = most(level), held = most(one)
    expect(held).toBeLessThan(0.5)
    expect(short).toBeGreaterThan(10)
    expect(one.stance(up).states?.tip).toBeUndefined()
    expect(one.stance(hit).states?.tip).toBeUndefined()
    expect(one.stance(hit - 1).states!.tip![0]).toBeCloseTo(-G[0], 6)
    for (let n = up + 2; n < hit; n++) expect(one.stance(n).states!.tip![0]).toBeLessThanOrEqual(one.stance(n - 1).states!.tip![0])
    const falls: string[] = []
    for (let n = hit - 2; n <= hit; n++) {
      const a = footAt(n)
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); level.pose(n, f.m as never); f.room.updateMatrixWorld(true)
      const b = boxOf(f.look.object.getObjectByName('foot.1')!)
      falls.push(`${n}: ${a.low.toFixed(1)} up against ${b.low.toFixed(1)}`)
      expect(Math.abs(a.low - b.low)).toBeLessThan(0.5)
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.5)
    }
    console.log(`PRINT second slam ${up} to ${hit}: the most a shin's end stands off its ankle ${held.toFixed(2)} with the hull sitting back ${G[0]}, ${short.toFixed(1)} with the hull level; the slam foot's underside, sat back against level: ${falls.join('; ')}`)
  })
  it('it walks to the stand of the swipe and is seen walking: it moves on every frame of the walk and its feet are set by its end', () => {
    for (let n = at(W.walks[0]) + 2; n < at(W.walks[1]) - 1; n++) expect(pace(n)).toBeGreaterThan(0.05)
    let fastest = 0
    for (let n = at(W.walks[0]) + 1; n <= at(W.walks[1]); n++) fastest = Math.max(fastest, pace(n))
    console.log(`PRINT walk to the swipe: fastest ${fastest.toFixed(2)} a frame, stand (${swipes.x.toFixed(0)},${swipes.y.toFixed(0)}) heading ${((swipes.heading * 180) / Math.PI).toFixed(1)}`)
    expect(fastest).toBeLessThan(6.5)
    for (let n = at(W.walks[1]) + 1; n <= cut + 14; n++) { const s = one.stand(n); expect(Math.hypot(s.x - swipes.x, s.y - swipes.y)).toBeLessThan(1e-6); expect(s.heading).toBeCloseTo(swipes.heading, 9) }
  })
  it('the left foreleg is wound in three notches, each within four frames of its beat, held, and its foot is over his place on the beat of the cut', () => {
    const high = (n: number): number => footAt(n, 'foot.0').low
    expect(high(at(W.notches[0]!) - 1)).toBeLessThan(20)
    let last = high(at(W.notches[0]!) - 1)
    for (let i = 0; i < W.notches.length; i++) {
      const b = at(W.notches[i]!), next = i + 1 < W.notches.length ? at(W.notches[i + 1]!) : cut - 6
      expect(high(b + W.over)).toBeGreaterThan(last + 10)
      for (let n = b + W.over; n < next; n += 3) expect(high(n)).toBeCloseTo(high(b + W.over), 6)
      last = high(b + W.over)
    }
    const on = footAt(cut, 'foot.0')
    console.log(`PRINT swipe, cut ${cut}: wound ${last.toFixed(0)} up; foot on the cut (${on.x.toFixed(0)},${on.y.toFixed(0)}) underside ${on.low.toFixed(0)}`)
    expect(Math.hypot(on.x - W.on.x, on.y - W.on.y)).toBeLessThan(12)
    expect(Math.abs((on.low + on.top) / 2 - MEETS.swipe.high)).toBeLessThan(15)
    for (const name of ['foot.1', 'foot.2', 'foot.3']) expect(footAt(cut, name).low).toBeLessThan(20)
  })
  it('where it rests between its moves all four feet are on the floor', () => {
    for (const n of [at(C.folds[0]), at(P.walks[1]) + 2, at(P.lands) + 20, at(W.walks[1]) + 2, at(W.notches[0]!) - 1]) for (const name of ['foot.0', 'foot.1', 'foot.2', 'foot.3']) expect(footAt(n, name).low).toBeLessThan(3)
  })
  it('no foot stands in the plate of a pillar from the fold to the bar line', () => {
    const plates = [[185, 372], [577, 352], [157, 712], [563, 925], [1384, 352], [1775, 373], [1397, 722], [1802, 712]] as const
    const w = new THREE.Vector3()
    for (let n = at(C.folds[0]); n <= at('21.1'); n += 3) {
      footAt(n)
      for (const name of ['foot.0', 'foot.1', 'foot.2', 'foot.3']) {
        f.look.object.getObjectByName(name)!.getWorldPosition(w)
        for (const [px, py] of plates) expect(Math.max(Math.abs(w.x + 960 - px), Math.abs(540 - w.y - py))).toBeGreaterThan(38 + 20)
      }
    }
  })
  it('after the cut it walks to where the carried bars have it on their first frame', () => {
    const s = one.stand(at(A.walks[1]))
    expect(Math.hypot(s.x - A.to.x, s.y - A.to.y)).toBeLessThan(0.05)
    expect(deg(at(A.walks[1]))).toBeCloseTo(A.heading, 1)
    expect(pace(at(A.walks[0]) - 1)).toBe(0)
  })
  it('with a tell handed in it lifts no lamp of its own: the forelegs are told through each wait of a slam and the left foreleg through the notches', () => {
    const calls: { kind: string; legs: readonly number[]; n: number; from: number | readonly number[]; contact: number }[] = []
    const tell: Tell = {
      told: (s, legs, n, from, contact) => { calls.push({ kind: 'told', legs, n, from, contact }); return s },
      notched: (s, legs, n, notches, contact) => { calls.push({ kind: 'notched', legs, n, from: notches, contact }); return s },
      forelegs: [0, 1], left: [0]
    }
    const told = roundOne({ tell }), S = ROUND_ONE.slam
    for (const n of [at(S.lands) - 1, hit - 1, cut - 1]) expect(told.stance(n).states!.lamps).toEqual([1, 1, 1, 1, 1])
    expect(calls.map((c) => c.kind)).toEqual(['told', 'told', 'notched'])
    expect(calls[0]).toMatchObject({ legs: [0, 1], from: at(S.tells), contact: at(S.lands) })
    expect(calls[1]).toMatchObject({ legs: [0, 1], from: at(P.tells), contact: hit })
    expect(calls[2]).toMatchObject({ legs: [0], from: W.notches.map((b) => at(b)), contact: cut })
    expect(one.stance(hit - 1).states!.lamps![0]!).toBeGreaterThan(2)
    expect(one.stance(cut - 1).states!.lamps![0]!).toBeGreaterThan(2)
    expect(one.stance(cut).states!.lamps![0]!).toBe(1)
  })
})

describe('the kit: what the machine has lost, said by the cell as numbers', () => {
  const f = figure()
  const early = at('9.1'), late = at('40.1')
  const gun = (): THREE.Object3D => {
    const body = f.look.object.getObjectByName('boss-button')!.parent!
    return body.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX')!
  }
  const shown = (o: THREE.Object3D): boolean => { let k: THREE.Object3D | null = o; while (k) { if (!k.visible) return false; k = k.parent } return true }
  const print = (n: number, s: Stance): string => {
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
    act(n, f.m as never, s)
    f.room.updateMatrixWorld(true)
    const out: string[] = []
    f.look.object.traverse((o) => { out.push(`${o.matrixWorld.elements.map((e) => e.toFixed(4)).join(',')}${shown(o) ? 1 : 0}`) })
    return out.join(';')
  }
  const stance = (state: NonNullable<Stance['state']>): Stance => ({ x: 960, y: 540, heading: Math.PI, turret: 1, state })
  const whole = { frame: early, shed: null, carriage: true, shut: false, bare: 0 } as const
  it('with the numbers given the frame handed in changes nothing: the same picture early and late', () => {
    expect(print(late, stance(whole))).toBe(print(early, stance(whole)))
    expect(print(late, stance({ ...whole, bare: 1 }))).toBe(print(early, stance({ ...whole, bare: 1 })))
    expect(print(late, stance(whole))).not.toBe(print(late, { x: 960, y: 540, heading: Math.PI, turret: 1 }))
  })
  it('the carriage is on or gone, the turret shut or not, and the cap bare by its number, as said', () => {
    print(late, stance(whole))
    expect(shown(gun())).toBe(true)
    print(early, stance({ ...whole, carriage: false }))
    expect(shown(gun())).toBe(false)
    print(early, stance({ ...whole, shut: true }))
    expect(shown(gun())).toBe(false)
    const glow = (n: number, bare: number): string => {
      print(n, stance({ ...whole, bare }))
      const out: string[] = []
      f.look.object.getObjectByName('boss-button')!.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (mesh.isMesh) for (const k of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) { const e = (k as THREE.MeshStandardMaterial).emissive; if (e) out.push(e.toArray().map((c) => c.toFixed(4)).join(',')) }
      })
      return out.join(';')
    }
    expect(glow(early, 1)).not.toBe(glow(early, 0))
    expect(glow(late, 1)).toBe(glow(early, 1))
    expect(glow(late, 0)).toBe(glow(early, 0))
  })
  it('the knee plate sits on the leg or lies where it was thrown, as said', () => {
    const plate = (state: NonNullable<Stance['state']>, n: number): string => {
      print(n, stance(state))
      const leg = f.look.object.getObjectByName(SHED.leg)!, out: string[] = []
      leg.traverse((o) => { o.getWorldPosition(v); out.push(`${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`) })
      return out.join(';')
    }
    const on = plate(whole, early), to = pointOf({ x: 960, y: 540, heading: Math.PI }, 200, 150, 0)
    expect(plate(whole, late)).toBe(on)
    const off = plate({ ...whole, shed: { since: SHED.flight, to } }, early)
    expect(off).not.toBe(on)
    expect(plate({ ...whole, shed: { since: SHED.flight, to } }, late)).toBe(off)
    expect(plate(whole, early)).toBe(on)
  })
})
