import fs from 'node:fs'
const root = process.argv[2]; const src = process.argv[3]; const outDir = process.argv[4]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const C = await load('/src/audio/cues.ts')
const table = L.table; const TIER_Y = L.TIER_Y; const TIERS = L.TIERS; const APRON_Y = L.APRON_Y
const lines = fs.readFileSync(src, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
const taps = lines.filter((l) => l.k === 'tap'); const frames = lines.filter((l) => l.k === 'frame')
const F0 = 4758; const R = 0.5; const G = 0.12249755859375
const tapAt = new Map(taps.map((t) => [t.n, t]))
const frameOf = new Map(frames.map((f) => [f.f, f]))
const NB = taps[0].balls.length
const bname = (i) => (i === 0 ? 'clear' : `steel.${i}`)
const sprite = (i) => (i === 0 ? 'ball.clear' : `ball.steel.${i}`)
const tierOf = (y) => { let k = 0; for (let j = 0; j < TIER_Y.length; j++) if (y >= TIER_Y[j]) k = j; return y >= APRON_Y ? 'apron' : TIERS[k] }
const r2 = (v) => (v === null || v === undefined || Number.isNaN(v) ? '' : String(Math.round(v * 100) / 100))
// time of the state after tap n
const when = (n) => { const q = n + 1; const f = F0 + Math.floor(q / 4); return { frame: f, ms: r2((q % 4) * (1000 / 240)), unit: f - F0, s: (q / 240).toFixed(3) } }
const lens = (i, n) => {
  const f = frameOf.get(F0 + Math.round((n + 1) / 4)); const b = f && f.balls.find((x) => x.id === sprite(i))
  if (!b) return { in: 'not drawn', x: '', y: '' }
  const [x, y, z] = b.at
  return { in: x >= 0 && x <= 960 && y >= 0 && y <= 540 && z < 1 ? 'yes' : 'no', x: r2(x), y: r2(y) }
}
// nearest named thing to a place, by the layout
const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t) }
const dBox = (p, [x, y, w, h]) => Math.hypot(Math.max(x - p[0], 0, p[0] - x - w), Math.max(y - p[1], 0, p[1] - y - h))
const things = []
for (const s of table.segs) things.push([s.kind, s.id, (p) => dSeg(p, s.a, s.b)])
for (const p0 of table.posts) things.push([p0.lamp ? 'lamp post' : 'post', p0.id, (p) => Math.hypot(p[0] - p0.c[0], p[1] - p0.c[1]) - p0.r])
for (const b of table.bumpers) things.push(['bumper', b.id, (p) => Math.hypot(p[0] - b.c[0], p[1] - b.c[1]) - b.r])
for (const m of table.models) if (m.solid) for (const q of L.solids(m)) things.push(['building', m.id, (p) => dBox(p, q)])
for (const s of table.slings) for (const [a, b] of [[s.a, s.b], [s.b, s.c], [s.a, s.c]]) things.push(['sling', s.id, (p) => dSeg(p, a, b)])
for (const t of table.targets) things.push(['target', t.id, (p) => dBox(p, t.box)])
for (const f of table.flippers) things.push(['bat', f.id, (p) => Math.max(0, Math.hypot(p[0] - f.pivot[0], p[1] - f.pivot[1]) - 2.2)])
const nearest = (p) => { let best = null; for (const [k, id, d] of things) { const v = d(p) - R; if (!best || v < best[2]) best = [k, id, v] } return best }
const lampPosts = new Set(table.posts.filter((p) => p.lamp).map((p) => p.id))
const kindOf = (k, id) => (k === 'post' && lampPosts.has(id) ? 'lamp post' : k === 'guide' ? 'rail (guide)' : k === 'rubber' ? 'rubber' : k)

// stage events by step, a pool that rows claim from
const pool = new Map()
for (const f of frames) for (const e of f.evs) { if (!pool.has(e.step)) pool.set(e.step, []); pool.get(e.step).push({ ...e, taken: false }) }
const claim = (n, test, span = 0) => { const got = []; for (let d = 0; d <= span; d++) for (const m of d === 0 ? [n] : [n + d, n - d]) for (const e of pool.get(m) ?? []) if (!e.taken && test(e.name)) { e.taken = true; got.push(e.name) } return got }
const cueOf = (names) => { const c = [...new Set(names.map((x) => C.cueOfEvent(x)).filter(Boolean))]; return c.length ? c.join(' + ') : 'none' }

const rows = []
const add = (r) => rows.push(r)
// 1. contact episodes
const key = (c) => `${c[0]}|${c[1]}`
const epis = []
for (let i = 0; i < NB; i++) {
  const open = new Map()
  for (const t of taps) {
    const now = new Set()
    if (t.touch[i]) for (const c of t.touch[i]) {
      if (c[6] <= 0) continue
      if (c[0] === 'ball' && Number(c[1]) < i) continue
      const k = key(c); now.add(k)
      const e = open.get(k)
      const pre = t.pre[i]; const o = c[0] === 'ball' ? t.pre[Number(c[1])] : null
      const rel = [pre[2] - (o ? o[2] : 0), pre[3] - (o ? o[3] : 0)]
      const vn = Math.abs(rel[0] * c[4] + rel[1] * c[5])
      const dv = Math.hypot(t.post[i][2] - pre[2], t.post[i][3] - pre[3] - G)
      if (e && t.n - e.last <= 3) { e.last = t.n; e.steps++; e.sp.push(Math.hypot(pre[2], pre[3])); if (dv > 1 && vn > 1 && t.n - e.lastHit >= 6) { e.again.push({ n: t.n, vn, pre, o, dv, post: t.post[i] }) ; e.lastHit = t.n } else if (dv > 1) e.lastHit = t.n }
      else { const ne = { i, kind: c[0], id: c[1], n: t.n, last: t.n, steps: 1, vn, pre, o, post: t.post[i], rel: Math.hypot(rel[0], rel[1]), sp: [Math.hypot(pre[2], pre[3])], again: [], lastHit: t.n, dv }; open.set(k, ne); epis.push(ne) }
    }
  }
}
const simAt = (n, i, test, span = 3) => { const got = []; for (let m = n - span; m <= n + span; m++) { const t = tapAt.get(m); if (t) for (const e of t.events) if (!e.taken && test(e)) { e.taken = true; got.push({ ...e, n: m }) } } return got }
const matchId = (a, b) => a === b || a.startsWith(b + '.') || b.startsWith(a + '.')
const outSpeed = (n, i) => { const t = tapAt.get(n + 1); const p = t && t.pre[i]; const q = tapAt.get(n).post[i]; return p ? Math.hypot(p[2], p[3]) : Math.hypot(q[2], q[3]) }
const hitRow = (e, h, again) => {
  const i = e.i; const two = e.kind === 'ball'; const j = two ? Number(e.id) : -1
  const w = when(h.n); const lz = lens(i, h.n); const lz2 = two ? lens(j, h.n) : null
  const sims = two ? simAt(h.n, 0, (x) => x.name === 'ball-hit' && (x.id === `steel.${j}` || x.id === `steel.${i}`) && i === 0) : simAt(h.n, i, (x) => x.ball === i && matchId(x.id, e.id))
  const st = []
  for (const s of sims) {
    st.push(...claim(s.n, (nm) => nm.startsWith(`hit:${i}:`) || (i === 0 && (nm.startsWith('strike:') || nm === 'loot')), 0))
    const want = i === 0 ? (s.name === 'bumper' ? ['bumper', 'flasher'] : s.name === 'ball-hit' ? ['flasher'] : [s.name]) : s.name === 'bumper' || s.name === 'sling' ? ['flasher'] : []
    let one = false
    st.push(...claim(s.n, (nm) => { if (one || !want.includes(nm)) return false; one = true; return true }, 0))
  }
  add({ type: 'hit', n: h.n, ...w, ball: two ? `${bname(i)} + ${bname(j)}` : bname(i), kind: two ? 'another ball' : kindOf(e.kind, e.id), name: two ? `${bname(i)} on ${bname(j)}` : e.id,
    speed_in: two ? Math.hypot(h.pre[2] - h.o[2], h.pre[3] - h.o[3]) : Math.hypot(h.pre[2], h.pre[3]), speed_normal: h.vn, speed_out: outSpeed(h.n, i),
    tier: tierOf(h.pre[1]), x: h.pre[0], y: h.pre[1] - (TIER_Y[TIERS.indexOf(tierOf(h.pre[1]))] ?? 0), in_lens: two ? (lz.in === 'yes' || lz2.in === 'yes' ? 'yes' : lz.in) : lz.in, sx: lz.x, sy: lz.y,
    sim: sims.map((s) => s.name).join(' + '), stage: st.join(' + '), sound: cueOf(st),
    note: [again ? 'struck again while still touching' : '', two ? `speeds ${r2(Math.hypot(h.pre[2], h.pre[3]))} and ${r2(Math.hypot(h.o[2], h.o[3]))}` : '', e.kind === 'bat' ? (tapAt.get(h.n).flip.some((v, s) => v !== (tapAt.get(h.n - 1)?.flip[s] ?? v)) ? 'bat moving' : 'bat still') : ''].filter(Boolean).join('; ') })
}
for (const e of epis) {
  hitRow(e, e, false)
  for (const a of e.again) hitRow(e, a, true)
  if (e.last - e.n + 1 >= 6) {
    const w = when(e.n); const w2 = when(e.last); const two = e.kind === 'ball'
    let inl = 0, all = 0; for (let n = e.n; n <= e.last; n += 4) { all++; if (lens(e.i, n).in === 'yes') inl++ }
    add({ type: 'span', n: e.n, _last: e.last, _i: e.i, _touch: e.steps, _track: Array.from({ length: e.last - e.n + 1 }, (_, k) => { const p = tapAt.get(e.n + k)?.pre[e.i]; return [e.n + k, p ? Math.hypot(p[2], p[3]) : null] }), ...w, end_frame: w2.frame, end_s: w2.s, ball: two ? `${bname(e.i)} + ${bname(Number(e.id))}` : bname(e.i), kind: two ? 'another ball (staying together)' : `along ${kindOf(e.kind, e.id)}`, name: two ? `${bname(e.i)} on ${bname(Number(e.id))}` : e.id,
      speed_in: e.sp[0], speed_mean: e.sp.reduce((a, b) => a + b, 0) / e.sp.length, speed_max: Math.max(...e.sp), speed_out: e.sp[e.sp.length - 1], tier: tierOf(e.pre[1]), x: e.pre[0], y: e.pre[1] - (TIER_Y[TIERS.indexOf(tierOf(e.pre[1]))] ?? 0),
      in_lens: inl === all ? 'yes' : inl === 0 ? 'no' : 'part', sx: '', sy: '', sim: '', stage: '', sound: 'none', note: `touching on ${e.steps} of ${e.last - e.n + 1} steps of 1/240 s; in the lens on ${inl} of ${all} frames read` })
  }
}
// 2. the sim's own events that no contact row took
const EK = { flipper: 'bat (stroke, no ball needed)', spinner: 'gate (spinner)', 'drop-target': 'target (drop)', standup: 'target (standup)', 'scoop-in': 'cup (taken in)', 'kicker-in': 'cup (taken in)', 'scoop-kick': 'cup (thrown out)', eject: 'cup (thrown out)', 'doors-slam': 'doors', 'doors-open': 'doors', drain: 'drain', 'at-outlet': 'drain (outlet)', plunger: 'plunger', 'at-plunger': 'plunger (seated)', 'tier-fall': 'fall to the next floor', 'rail-out': 'rail end (onto the floor)', 'ramp-roll': 'ramp (start)', spiral: 'ramp (spiral start)', 'tube-run': 'tube (start)', 'carpet-roll': 'floor (carpet)', shot: 'bat (shot)', 'ball-hit': 'another ball', bumper: 'bumper', sling: 'sling', 'gate-take': 'gate', 'ball-save': 'gate (save)', 'mom-save': 'gate (save)', lift: 'lift', 'steel-out': 'steel ball out', outlane: 'outlane', escape: 'outlane' }
for (const t of taps) for (const e of t.events) {
  if (e.taken) continue
  e.taken = true
  const i = e.ball; const w = when(t.n); const b = i >= 0 ? t.balls[i] : null; const lz = i >= 0 ? lens(i, t.n) : { in: '', x: '', y: '' }
  const st = []
  if (i >= 0) st.push(...claim(t.n, (nm) => nm.startsWith(`hit:${i}:`) || (i === 0 && (nm.startsWith('strike:') || nm === 'loot')), 0))
  const want = e.name === 'flipper' ? ['flipper', 'flipper-save'] : i === 0 ? (e.name === 'bumper' ? ['bumper', 'flasher'] : e.name === 'ball-hit' || e.name === 'ball-save' || e.name === 'gate-take' ? ['flasher', 'flipper-save'] : e.name === 'scoop-in' ? ['inbox-take', 'firehouse-take'] : [e.name]) : e.name === 'bumper' || e.name === 'sling' ? ['flasher'] : []
  let one = false
  st.push(...claim(t.n, (nm) => { if (one || !want.includes(nm)) return false; one = true; return true }, 0))
  const y = e.name === 'flipper' ? null : e.y
  const thrown = e.name === 'bumper' || e.name === 'sling' || e.name === 'shot'
  const kk = thrown ? t.kicks.find((k, j) => j >= t.inner && k[0] === i) : null
  add({ type: thrown ? 'hit' : 'event', n: t.n, ...w, ball: i >= 0 ? bname(i) : 'none', kind: EK[e.name] ?? e.name, name: e.id, speed_in: kk ? Math.hypot(kk[3], kk[4]) : b ? Math.hypot(b.vx, b.vy) || Math.abs(b.speed) : null, speed_out: kk ? Math.hypot(kk[5], kk[6]) : null, tier: y === null ? '' : tierOf(y), x: e.x, y: y === null ? null : y - (TIER_Y[TIERS.indexOf(tierOf(y))] ?? 0), in_lens: lz.in, sx: lz.x, sy: lz.y, sim: e.name, stage: st.join(' + '), sound: cueOf(st), note: e.name === 'bumper' ? 'thrown by the bumper at a gap of at most 0.05 balls, before the bodies touch' : e.name === 'sling' ? 'thrown by the sling at a gap of at most 0.06 balls, before the bodies touch' : e.name === 'flipper' ? 'the stroke of the bat itself; its place is not read against the lens' : 'named by the sim, with no touching pair of bodies behind it' })
}
// 3. throws that are no touch of two bodies: the sim's own (a shut lift door) and the page's (a ball turned on its way)
for (const t of taps) t.kicks.forEach((k, j) => {
  const [i, x, y, a0, a1, b0, b1] = k
  const a = Math.hypot(a0, a1); const b = Math.hypot(b0, b1)
  const ang = a > 0 && b > 0 ? Math.abs(Math.atan2(a0 * b1 - a1 * b0, a0 * b0 + a1 * b1)) * 180 / Math.PI : 0
  const big = ang > 15 || Math.abs(b - a) > 0.2 * Math.max(a, 1)
  const sim = j >= t.inner
  const told = (m0, m1) => { for (let m = m0; m <= m1; m++) { const q = tapAt.get(m); if (q && q.events.some((e) => e.ball === i)) return true } return false }
  if (sim) {
    if (told(t.n, t.n) || !big) return
    const w = when(t.n); const lz = lens(i, t.n); const door = Math.sign(a0) !== Math.sign(b0) && Math.abs(a1 - b1) < 1e-6
    add({ type: 'hit', n: t.n, ...w, ball: bname(i), kind: door ? 'lift door (shut)' : 'thrown by the sim', name: door ? `${tierOf(y)}.lift` : `nearest ${nearest([x, y])[1]}`, speed_in: a, speed_normal: door ? Math.abs(a0) : null, speed_out: b, tier: tierOf(y), x, y: y - (TIER_Y[TIERS.indexOf(tierOf(y))] ?? 0), in_lens: lz.in, sx: lz.x, sy: lz.y, sim: '', stage: '', sound: 'none', note: 'the sim turns the ball back with no body there and says nothing' })
    return
  }
  const st = claim(t.n, (nm) => nm.startsWith(`hit:${i}:`), 1)
  if (st.length && i === 0) st.push(...claim(t.n, (nm) => nm.startsWith('strike:') && nm.split(':')[1] === st[0].split(':')[2], 1))
  if (!big && !st.length) return
  let near = false
  for (let m = t.n - 3; m <= t.n + 1; m++) { const q = tapAt.get(m); if (q && q.touch[i] && q.touch[i].some((c) => c[6] > 0)) near = true }
  if (told(t.n - 3, t.n)) near = true
  if (near && !st.length) return
  const w = when(t.n - 1); const lz = lens(i, t.n - 1); const nr = nearest([x, y])
  add({ type: 'turn', n: t.n - 1, ...w, ball: bname(i), kind: near ? 'thrown on from a touch' : 'no thing touched', name: st.length ? st[0].split(':')[2] : `nearest ${nr[1]}`, speed_in: a, speed_normal: null, speed_out: b, tier: tierOf(y), x, y: y - (TIER_Y[TIERS.indexOf(tierOf(y))] ?? 0), in_lens: lz.in, sx: lz.x, sy: lz.y, sim: '', stage: st.join(' + '), sound: cueOf(st), note: `the page turns the ball ${Math.round(ang)} degrees; nearest thing ${nr[0]} ${nr[1]} at ${r2(Math.max(0, nr[2]))} balls from the ball's skin` })
})
// 4. spans by mode: rail, hold, tow, floor
const RK = { feed: 'tube (feed)', launch: 'rail (plunger lane)', drain: 'drain (trough)', highway: 'ramp (highway)', spiral: 'ramp (spiral)', ladder: 'rail (ladder)' }
const spanKind = (was) => { const [m, ...rest] = was.split(':'); const id = rest.join(':'); if (m === 'plane') return ['floor', 'floor']; if (m === 'rail') return [RK[id] ?? (id.startsWith('chute') ? 'tube (chute)' : id.startsWith('outlane') ? 'rail (outlane)' : id.startsWith('lift') ? 'lift' : 'rail'), id]; if (m === 'hold') return ['cup (held)', id]; if (m === 'tow') return [id.startsWith('gate') ? 'gate (drawn in)' : 'drawn to a place', id]; return [null, id] }
for (let i = 0; i < NB; i++) {
  let cur = null
  const end = () => {
    if (!cur) return
    const [kind, id] = spanKind(cur.was)
    if (kind) {
      const w = when(cur.n - 1); const w2 = when(cur.last)
      let inl = 0, all = 0; for (let n = cur.n; n <= cur.last; n += 4) { all++; if (lens(i, n).in === 'yes') inl++ }
      const sp = cur.sp
      add({ type: 'span', n: cur.n - 1, _last: cur.last, _i: i, _touch: '', _track: sp.map((v, k) => [cur.n + k, v]), ...w, end_frame: w2.frame, end_s: w2.s, ball: bname(i), kind, name: kind === 'floor' ? tierOf(cur.y) : id, speed_in: sp[0], speed_mean: sp.reduce((a, b) => a + b, 0) / sp.length, speed_max: Math.max(...sp), speed_out: sp[sp.length - 1], tier: tierOf(cur.y), x: cur.x, y: cur.y - (TIER_Y[TIERS.indexOf(tierOf(cur.y))] ?? 0), in_lens: inl === all ? 'yes' : inl === 0 ? 'no' : 'part', sx: '', sy: '', sim: '', stage: '', sound: '', note: `in the lens on ${inl} of ${all} frames read` })
    }
    cur = null
  }
  let prev = null
  for (const t of taps) {
    const was = t.was[i]; const b = t.balls[i]
    const tr = kind0(was, b)
    if (cur && (cur.key !== tr || t.n - cur.last > 1)) end()
    const p = prev && prev.n === t.n - 1 ? prev.balls[i] : null
    const v = p && p.mode !== 'none' && b.mode !== 'none' ? Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z) * 240 : Math.hypot(b.vx, b.vy)
    if (!cur) cur = { key: tr, was, n: t.n, last: t.n, sp: [], x: b.x, y: b.y }
    cur.last = t.n; cur.sp.push(v)
    prev = t
  }
  end()
}
function kind0(was, b) { return was.startsWith('plane') ? `plane:${tierOf(b.y)}` : was }
// 5. what the page said beside, that no row took
const left = []
for (const [n, es] of pool) for (const e of es) if (!e.taken) left.push({ n, name: e.name, x: e.x, y: e.y })
for (const e of left) {
  if (e.name.startsWith('strike:')) continue
  const w = when(e.n); const hit = e.name.startsWith('hit:') ? e.name.split(':') : null
  const i = hit ? Number(hit[1]) : 0; const lz = lens(i, e.n)
  add({ type: 'event', n: e.n, ...w, ball: hit ? bname(i) : 'clear or none', kind: hit ? 'page strike' : 'page event', name: hit ? hit[2] : e.name, tier: '', x: null, y: null, in_lens: lz.in, sx: lz.x, sy: lz.y, sim: '', stage: e.name, sound: cueOf([e.name]), note: hit ? 'a strike the page tells of with no touching pair read in the same step' : 'said by the page, not by the sim' })
}
rows.sort((a, b) => a.n - b.n || (a.type < b.type ? -1 : 1))
// spans by mode: which sound runs
for (const r of rows) if (r.type === 'span' && r.sound === '') r.sound = 'none of its own (see the table of kinds)'
const cols = ['row', 'type', 'film_frame', 'ms_in_frame', 'unit_frame', 'scene_s', 'end_frame', 'end_scene_s', 'ball', 'kind', 'name', 'speed_in', 'speed_normal', 'speed_mean', 'speed_max', 'speed_out', 'floor', 'x', 'y', 'in_lens', 'screen_x', 'screen_y', 'sim_event', 'page_events', 'sound_today', 'note']
const q = (v) => { const s = v === null || v === undefined ? '' : typeof v === 'number' ? r2(v) : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
const body = rows.map((r, k) => [k + 1, r.type, r.frame, r.ms, r.unit, r.s, r.end_frame, r.end_s, r.ball, r.kind, r.name, r.speed_in, r.speed_normal, r.speed_mean, r.speed_max, r.speed_out, r.tier, r.x, r.y, r.in_lens, r.sx, r.sy, r.sim, r.stage, r.sound, r.note].map(q).join(','))
const count = (f) => { const m = new Map(); for (const r of rows) { const k = f(r); m.set(k, (m.get(k) ?? 0) + 1) } return [...m].sort((a, b) => b[1] - a[1]) }
const hitsOnly = rows.filter((r) => r.type !== 'span')
const cnt = (list, f) => { const m = new Map(); for (const r of list) { const k = f(r); const v = m.get(k) ?? [0, 0, 0]; v[0]++; if (r.sound && r.sound !== 'none' && !r.sound.startsWith('none')) v[1]++; if (r.in_lens === 'yes') v[2]++; m.set(k, v) } return [...m].sort((a, b) => b[1][0] - a[1][0]) }
const baseKind = (k) => k.replace(/ \(.*/, '')
const out = { rows: rows.length, byType: count((r) => r.type), kinds: cnt(hitsOnly, (r) => `${r.type}: ${r.kind}`), spanKinds: cnt(rows.filter((r) => r.type === 'span'), (r) => r.kind.replace(/^along /, 'along: ')), balls: cnt(hitsOnly, (r) => r.ball), left: left.filter((e) => e.name.startsWith('strike:')).length }
fs.writeFileSync(outDir + '/spans.json', JSON.stringify(rows.map((r, k) => ({ row: k + 1, ...r })).filter((r) => r.type === 'span')))
fs.writeFileSync(outDir + '/summary.json', JSON.stringify(out, null, 1))
fs.writeFileSync(outDir + '/rows.csv', cols.join(',') + '\n' + body.join('\n') + '\n')
console.log(JSON.stringify(out.byType), 'rows', rows.length, 'strike left', out.left)
for (const [k, v] of out.kinds) console.log(k.padEnd(48), v.join('  '))
console.log('-- spans'); for (const [k, v] of out.spanKinds) console.log(k.padEnd(48), v.join('  '))
console.log('-- balls'); for (const [k, v] of out.balls) console.log(k.padEnd(28), v.join('  '))
await close()
