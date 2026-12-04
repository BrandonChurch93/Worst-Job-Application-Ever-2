import * as THREE from 'three'
import { it } from 'vitest'
import { makeBoss } from '../src/boss/look1'
import { project } from '../src/stage/camera'
import { at } from '../src/scenes/fight/clock'
import { atOf } from '../src/scenes/fight/contract'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import * as cell from '../src/scenes/fight/s8-bars-046-055/machine'
import * as hero from '../src/scenes/fight/s8-bars-046-055/hero'
import { STAND as TORN } from '../src/scenes/fight/kit/tears'
import { lens } from '../src/scenes/fight/s8-bars-046-055/lens'

const make = (): Machine => { const look = makeBoss(); const group = new THREE.Group(); group.add(look.object); const held = new THREE.Group(); held.add(group); return { look, states: machineStates(look.object), group } }
const V = new THREE.Vector3()
const BREAKS = [['52.1', null], ['52.4', 0], ['53.1', 3], ['53.3', 2]] as const
const END = '54.1'
const SET = TORN as unknown as { reach: number; turn: number; kick: number; fall: number; about: number[] | null }[]
type Pt = [number, number, number]
it('prints where the torn parts go on the picture', () => {
  const m = make()
  const out: string[] = []
  let scene0 = 0
  for (let s = 5000; s < 6000; s++) if (atOf(s).n >= at('52.1')) { scene0 = s; break }
  const steps = (process.env.STEPS ?? '1,2,4,8,12,18,24,28').split(',').map(Number)
  const shown = (o: THREE.Object3D): boolean => { let p: THREE.Object3D | null = o; while (p) { if (!p.visible) return false; p = p.parent } return true }
  const sweep = process.env.SWEEP
  const figs: Record<string, number> = {}
  void 0
  const run = (k: number, f: number, say: boolean): void => {
      const [on] = BREAKS[k]!
      {
      const n = at(on) + f
      if (n >= at(END)) return
      let scene = scene0
      while (atOf(scene).n < n) scene++
      const a = atOf(scene), pose = lens(a)
      if (!pose) return
      m.group.position.set(0, 0, 0); m.group.rotation.set(0, 0, 0); m.group.scale.set(1, 1, 1)
      cell.pose(n, m)
      m.look.object.updateWorldMatrix(true, true)
      const P = (p: THREE.Vector3): Pt => { const q = project(pose, [p.x, p.y, p.z], 960, 540); return [q.x, q.y, q.depth] }
      const tornNow = new Set<THREE.Object3D>(), tornAll = new Set<THREE.Object3D>()
      BREAKS.forEach(([o2, l2], j) => {
        if (n < at(o2)) return
        const roots: THREE.Object3D[] = []
        if (l2 === null) { const guns: THREE.Object3D[] = []; m.look.object.traverse((o) => { if (o.name === 'look1-gun') guns.push(o) }); if (guns[1]) roots.push(guns[1]) }
        else for (const p of ['thigh', 'shin', 'foot']) { const o = m.look.object.getObjectByName(`${p}.${l2}`); if (o) roots.push(o) }
        for (const r of roots) r.traverse((o) => { if (o.parent === r && o.getWorldPosition(new THREE.Vector3()).distanceTo(r.getWorldPosition(new THREE.Vector3())) > 200) return; tornAll.add(o); if (j === k) tornNow.add(o) })
      })
      const capO = m.look.object.getObjectByName('boss-button')!
      const capSet = new Set<THREE.Object3D>(); capO.traverse((o) => capSet.add(o))
      const legP: Pt[] = [], hullP: Pt[] = [], capP: Pt[] = []
      const legW: Pt[] = []
      let low = 1e9
      m.look.object.traverse((o) => {
        const me = o as THREE.Mesh
        if (!me.isMesh || !shown(me)) return
        const pos = me.geometry.getAttribute('position')
        if (!pos) return
        const to = tornNow.has(me) ? legP : capSet.has(me) ? capP : tornAll.has(me) ? null : hullP
        if (!to) return
        const step = Math.max(1, Math.floor(pos.count / (to === legP ? 80 : 12)))
        for (let i = 0; i < pos.count; i += step) { V.fromBufferAttribute(pos, i).applyMatrix4(me.matrixWorld); if (to === legP) { low = Math.min(low, V.z); legW.push([V.x, V.y, V.z]) } to.push(P(V)) }
      })
      const box = (ps: Pt[]) => ps.length ? [Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1])), Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1]))].map(Math.round) : []
      const lb = box(legP), cb = box(capP), hb = box(hullP)
      const inFrame = legP.filter((p) => p[0] >= 0 && p[0] <= 960 && p[1] >= 0 && p[1] <= 540).length / Math.max(1, legP.length)
      let gap = 1e9
      for (const p of legP) for (const q of hullP) gap = Math.min(gap, Math.hypot(p[0] - q[0], p[1] - q[1]))
      let capGap = 1e9
      for (const p of legP) capGap = Math.min(capGap, Math.max(cb[0]! - p[0], p[0] - cb[2]!, cb[1]! - p[1], p[1] - cb[3]!))
      const capNear = Math.min(...capP.map((p) => p[2]))
      const inBox = legP.filter((p) => p[0] >= cb[0]! && p[0] <= cb[2]! && p[1] >= cb[1]! && p[1] <= cb[3]!)
      const before = inBox.filter((p) => p[2] < capNear).length
      const capK = project(pose, (() => { const w = capO.getWorldPosition(new THREE.Vector3()); return [w.x, w.y, w.z] as [number, number, number] })(), 960, 540).pxPerUnit
      const h = hero.spot(a), pm = hero.palms?.(a)
      let heGap = 1e9, beamGap = 1e9, heS = ''
      let beamIn = 0, beamBefore = 0
      if (h) {
        const cs: Pt[] = []
        for (const dx of [-45, 45]) for (const dy of [-45, 45]) for (const dz of [-80, 80]) cs.push(P(V.set(h.x - 960 + dx, 540 - h.y + dy, h.z + dz)))
        const b = box(cs); heS = b.join(',')
        for (const p of legP) heGap = Math.min(heGap, Math.max(b[0]! - p[0], p[0] - b[2]!, b[1]! - p[1], p[1] - b[3]!))
      }
      if (pm) {
        const A = P(V.set(pm.x - 960, 540 - pm.y, pm.z)), B = P(capO.getWorldPosition(V))
        const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1
        for (const p of legP) { const t = Math.min(0.85, Math.max(0, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / L2)); beamGap = Math.min(beamGap, Math.hypot(p[0] - A[0] - t * dx, p[1] - A[1] - t * dy)) }
        for (const p of legP) { const t = Math.min(0.85, Math.max(0, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / L2)); if (Math.hypot(p[0] - A[0] - t * dx, p[1] - A[1] - t * dy) > 26 * capK) continue; beamIn++; if (p[2] < 1 / (1 / A[2] + t * (1 / B[2] - 1 / A[2]))) beamBefore++ }
      }
      const fw = [pose.target[0] - pose.eye[0], pose.target[1] - pose.eye[1]], fl = Math.hypot(fw[0]!, fw[1]!) || 1
      const hy = project(pose, [pose.eye[0] + (fw[0]! / fl) * 1e7, pose.eye[1] + (fw[1]! / fl) * 1e7, 0], 960, 540).y
      const sky = legW.filter((w) => { const dz = w[2] - pose.eye[2]; if (dz >= 0) return true; const u = -pose.eye[2] / dz, x = pose.eye[0] + (w[0] - pose.eye[0]) * u, y = pose.eye[1] + (w[1] - pose.eye[1]) * u; return Math.abs(x) > 960 || Math.abs(y) > 540 }).length / Math.max(1, legW.length)
      let cx = 0, cy = 0, cz = 0
      for (const w of legW) { cx += w[0] / legW.length; cy += w[1] / legW.length; cz += w[2] / legW.length }
      const sight = [cx - pose.eye[0], cy - pose.eye[1], cz - pose.eye[2]], sl = Math.hypot(...sight) || 1
      let far3 = 0, far2 = 0
      for (let i = 0; i < legW.length; i += 3) for (let j = i + 3; j < legW.length; j += 3) { far3 = Math.max(far3, Math.hypot(legW[i]![0] - legW[j]![0], legW[i]![1] - legW[j]![1], legW[i]![2] - legW[j]![2])); far2 = Math.max(far2, Math.hypot(legP[i]![0] - legP[j]![0], legP[i]![1] - legP[j]![1])) }
      const kpx = project(pose, [cx, cy, cz], 960, 540).pxPerUnit
      const broad = far2 / Math.max(1, far3 * kpx)
      const r = (x: number) => (x > 1e8 ? 'none' : String(Math.round(x)))
      Object.assign(figs, { beamIn, beamBefore, inBox: inBox.length, before, capK, inFrame, gap, capGap, heGap, beamGap, low, sky, broad, long: far2, sight: sight.map((v) => v / sl), lb  })
      if (say && process.env.WORLD) { const cw = capO.getWorldPosition(new THREE.Vector3()); out.push(`${on}+${String(f).padStart(3)} W ${scene + 7004} | part world ${Math.round(cx)},${Math.round(cy)},${Math.round(cz)} | cap world ${Math.round(cw.x)},${Math.round(cw.y)},${Math.round(cw.z)} | off ${Math.round(cx - cw.x)},${Math.round(cy - cw.y)}`) }
      if (say) out.push(`${on}+${String(f).padStart(2)} film ${scene + 7004} | part ${lb.join(',')} (${lb.length ? lb[2]! - lb[0]! : 0} by ${lb.length ? lb[3]! - lb[1]! : 0}) in ${(inFrame * 100).toFixed(0)}% low z ${Math.round(low)} off the floor behind ${(sky * 100).toFixed(0)}% (horizon y ${Math.round(hy)}) long ${Math.round(far2)} broadside ${(broad * 100).toFixed(0)}% sight ${sight.map((v) => (v / sl).toFixed(2)).join(',')} | hull ${hb.join(',')} gap ${r(gap)} | cap ${cb.join(',')} gap ${r(capGap)} (in box ${inBox.length} of ${legP.length}, before ${before}; ${capK.toFixed(2)} px a unit) | he ${heS} gap ${r(heGap)} | beam gap ${r(beamGap)} (in core ${beamIn}, before ${beamBefore})`)
    }
  }
  if (process.env.ABOUT) for (const k of process.env.ABOUT.split(',').map(Number)) {
    const was = SET[k]!.about
    run(k, 9, false)
    const sight = [...(figs.sight as unknown as number[])]
    const rows: { score: number; line: string }[] = []
    const cands: (number[] | null)[] = [null, sight, [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]]
    for (const c of cands) for (const sign of c ? [1, -1] : [1]) {
      SET[k]!.about = c ? c.map((v) => Number((v * sign).toFixed(2))) : null
      let b = 1, long = 1e9, cap = 1e9, beam = 1e9
      for (const f of [7, 9, 11]) { run(k, f, false); b = Math.min(b, figs.broad!); long = Math.min(long, figs.long!); cap = Math.min(cap, figs.capGap!); beam = Math.min(beam, figs.beamGap!) }
      rows.push({ score: long, line: `${BREAKS[k]![0]} about ${JSON.stringify(SET[k]!.about)} | at +7 to +11: long ${Math.round(long)} broadside ${(b * 100).toFixed(0)}% cap ${Math.round(cap)} beam ${Math.round(beam)}` })
    }
    SET[k]!.about = was
    rows.sort((p, q) => q.score - p.score)
    out.push(...rows.slice(0, 8).map((r) => r.line))
  }
  else if (process.env.GUN) {
    const k = Number(process.env.GUN), was = { ...SET[k]! }, rows: { score: number; line: string }[] = []
    const fr = (process.env.FR ?? '1,6,10,18,28,45,70,85,87,94,105,113,115,118,122,126,130,136,142,143,146,150,152,156,160,165,171').split(',').map(Number)
    const b0 = at(BREAKS[k]![0])
    const eyes = ['52.1', '52.4', '53.1', '53.2', '53.3'].map((x) => at(x) - b0)
    for (const turn of (process.env.TURNS ?? '-85,-60,-40,-20,0,20,40,60,85').split(',').map(Number)) for (const reach of (process.env.REACH ?? '130,200,280').split(',').map(Number)) for (const kf of (process.env.KICK ?? `${was.kick}:${was.fall}`).split(',')) {
      const [kick, fall] = kf.split(':').map(Number)
      Object.assign(SET[k]!, { turn, reach, kick, fall })
      const per = [0, 1, 2, 3].map(() => ({ in: 1, cap: 1e9, beam: 1e9, he: 1e9, before: 0, box: '' }))
      let long9 = 0, broad9 = 0
      for (const f of fr) {
        if (b0 + f >= at(END)) continue
        let e = 0
        while (e < 3 && f >= eyes[e + 1]!) e++
        run(k, f, false)
        const q = per[e]!
        if (f === 9) { long9 = figs.long!; broad9 = figs.broad! }
        q.in = Math.min(q.in, figs.inFrame!); q.cap = Math.min(q.cap, figs.capGap!); q.beam = Math.min(q.beam, figs.beamGap!); q.he = Math.min(q.he, figs.heGap!); q.before = Math.max(q.before, figs.before!); q.box = (figs.lb as unknown as number[]).join(',')
      }
      const used = per.filter((q) => q.cap < 1e8)
      const inMin = Math.min(...used.map((q) => q.in)), cap = Math.min(...used.map((q) => q.cap)), beam = Math.min(...used.map((q) => q.beam)), he = Math.min(...used.map((q) => q.he))
      const ok = inMin >= 0.97 && cap >= 10 && beam >= Number(process.env.BEAM ?? 40) && he >= 30
      rows.push({ score: (ok ? 1000 : 0) + 300 * inMin + Math.min(cap, 40) + Math.min(beam, 80) + Math.min(he, 40), line: `${BREAKS[k]![0]} turn ${turn} reach ${reach} kick ${kick} fall ${fall} ${ok ? 'OK' : '--'} long ${Math.round(long9)} ${(broad9 * 100).toFixed(0)}% | ` + used.map((q, i) => `eye${i + (4 - used.length)} in ${(q.in * 100).toFixed(0)}% cap ${Math.round(q.cap)}${q.before ? ' BEFORE ' + q.before : ''} beam ${Math.round(q.beam)} he ${Math.round(q.he)} end ${q.box}`).join(' | ') })
    }
    Object.assign(SET[k]!, was)
    rows.sort((p, q) => q.score - p.score)
    out.push(...rows.slice(0, Number(process.env.TOP ?? 12)).map((r) => r.line))
  }
  else if (!sweep) for (let k = 0; k < BREAKS.length; k++) for (const f of steps) run(k, f, true)
  else for (const k of sweep.split(',').map(Number)) {
    const was = { ...SET[k]! }, rows: { score: number; line: string }[] = []
    const next = k + 1 < BREAKS.length ? at(BREAKS[k + 1]![0]) : at(END)
    const last = Math.min(next, at(END)) - at(BREAKS[k]![0]) - 1
    for (const turn of (process.env.TURNS ?? '-85,-70,-55,-40,-25,-10,0,10,25,40,55,70,85').split(',').map(Number)) for (const reach of (process.env.REACH ?? '160,240,320,400').split(',').map(Number)) for (const kf of (process.env.KICK ?? `${was.kick}:${was.fall}`).split(',')) {
      const [kick, fall] = kf.split(':').map(Number)
      Object.assign(SET[k]!, { turn, reach, kick, fall })
      if (process.env.SIGHT !== '0') { SET[k]!.about = null; run(k, 9, false); SET[k]!.about = (figs.sight as unknown as number[]).map((v) => Number(v.toFixed(2))) }
      let inMin = 1, cap = 1e9, beam = 1e9, he = 1e9, mid = 0, end = 0, sky = 0, long = 0, broad = 0
      let at10 = '', atEnd = ''
      const capFrom = Number(process.env.CAPFROM ?? 6)
      run(k, 1, false)
      inMin = Math.min(inMin, figs.inFrame!)
      for (const f of [...(process.env.FRS ?? '6,10,18').split(',').map(Number), last]) {
        run(k, f, false)
        if (f === 10) { long = figs.long!; broad = figs.broad!; at10 = (figs.lb as unknown as number[]).join(',') }
        if (f === last) atEnd = (figs.lb as unknown as number[]).join(',')
        inMin = Math.min(inMin, figs.inFrame!); if (f >= capFrom) cap = Math.min(cap, figs.capGap!); beam = Math.min(beam, figs.beamGap!); he = Math.min(he, figs.heGap!)
        if (f === 10) { mid = figs.gap!; sky = figs.sky! }
        if (f === last) end = figs.gap!
      }
      const ok = inMin >= 0.97 && cap >= 12 && beam >= 12 && he >= 30
      rows.push({ score: (ok ? 1000 : 0) + 400 * inMin + Math.min(cap, 60) + Math.min(beam, 60) + 60 * broad + 0.3 * Math.min(mid, end), line: `${BREAKS[k]![0]} turn ${turn} reach ${reach} kick ${kick} fall ${fall} about ${JSON.stringify(SET[k]!.about)} | at +10 long ${Math.round(long)} broadside ${(broad * 100).toFixed(0)}% | box +10 ${at10} end ${atEnd} | in ${(inMin * 100).toFixed(0)}% cap ${Math.round(cap)} beam ${Math.round(beam)} he ${Math.round(he)} | free of the body at +10 ${Math.round(mid)}, at +${last} ${Math.round(end)}${ok ? '' : ' NOT OK'}` })
    }
    Object.assign(SET[k]!, was)
    rows.sort((p, q) => q.score - p.score)
    out.push(...rows.slice(0, Number(process.env.TOP ?? 10)).map((r) => r.line))
  }
  console.log('PLACE\n' + out.join('\n'))
}, 240000)
