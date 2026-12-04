export const makeSim = (L, g, R, fps, flipAt, fine = 64) => {
  const t = L.table
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const len = (a) => Math.hypot(a[0], a[1])
  const near = (p, a, b) => {
    const d = sub(b, a)
    const u = Math.max(0, Math.min(1, dot(sub(p, a), d) / (dot(d, d) || 1)))
    return [a[0] + d[0] * u, a[1] + d[1] * u]
  }
  const boxNear = (p, b) => [Math.max(b[0], Math.min(b[0] + b[2], p[0])), Math.max(b[1], Math.min(b[1] + b[3], p[1]))]
  const things = (tier) => {
    const out = []
    for (const s of t.segs) {
      if (s.tier !== tier) continue
      const gaps = t.openings.filter((o) => len(sub(near(o.a, s.a, s.b), o.a)) < 0.01 && len(sub(near(o.b, s.a, s.b), o.b)) < 0.01)
      out.push({ id: s.id, kind: 'wall', at: (p) => {
        const q = near(p, s.a, s.b)
        const gap = gaps.find((o) => len(sub(near(q, o.a, o.b), q)) < 1e-9)
        if (!gap) return q
        return len(sub(p, gap.a)) < len(sub(p, gap.b)) ? gap.a : gap.b
      } })
    }
    for (const s of t.posts) if (s.tier === tier) out.push({ id: s.id, kind: 'post', at: () => s.c, r: s.r })
    for (const m of t.models) if (m.tier === tier && m.solid) L.solids(m).forEach((q) => out.push({ id: m.id, kind: 'box', at: (p) => boxNear(p, q) }))
    for (const m of t.bumpers) if (m.tier === tier) out.push({ id: m.id, kind: 'cup', at: () => m.c, r: m.r, c: m.c })
    for (const m of t.targets) if (m.tier === tier && m.kind !== 'spinner') out.push({ id: m.id, kind: 'target', at: (p) => boxNear(p, m.box) })
    for (const s of t.slings) {
      if (s.tier !== tier) continue
      out.push({ id: s.id, kind: 'sling', at: (p) => near(p, s.a, s.c), s })
      out.push({ id: s.id + '.back', kind: 'wall', at: (p) => near(p, s.a, s.b) })
      out.push({ id: s.id + '.foot', kind: 'wall', at: (p) => near(p, s.b, s.c) })
    }
    for (const f of t.flippers) {
      if (f.tier !== tier) continue
      out.push({ id: f.id, kind: 'flipper', f, at: (p, time) => {
        const a = (flipAt(f.index, time) * Math.PI) / 180
        const side = f.side === 'left' ? 1 : -1
        const tip = [f.pivot[0] + side * L.FLIP_REACH * Math.cos(a), f.pivot[1] + L.FLIP_REACH * Math.sin(a)]
        return near(p, f.pivot, tip)
      }, rAt: (p, time) => {
        const a = (flipAt(f.index, time) * Math.PI) / 180
        const side = f.side === 'left' ? 1 : -1
        const tip = [f.pivot[0] + side * L.FLIP_REACH * Math.cos(a), f.pivot[1] + L.FLIP_REACH * Math.sin(a)]
        const d = sub(tip, f.pivot)
        const u = Math.max(0, Math.min(1, dot(sub(p, f.pivot), d) / dot(d, d)))
        return L.FLIP.radius + (L.FLIP.tip - L.FLIP.radius) * u
      } })
    }
    return out
  }
  const cache = {}
  const gapOf = (th, p, time) => {
    const q = th.at(p, time)
    return len(sub(p, q)) - R - (th.rAt ? th.rAt(p, time) : th.r ?? 0)
  }
  // The free roll from p with v under the slope until he first touches a thing of his board: the time, the place, his way there, the thing and its square at the touch.
  const fly = (p, v, tier, t0 = 0, limit = 2, skip = null) => {
    const list = (cache[tier] ??= things(tier))
    const at = (u) => [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
    const step = 1 / (fps * fine)
    let free = skip === null
    for (let u = step; u < limit; u += step) {
      const q = at(u)
      if (!free && gapOf(skip, q, t0 + u) > 0.02) free = true
      for (const th of list) {
        if (th === skip && !free) continue
        if (gapOf(th, q, t0 + u) >= 0) continue
        let lo = u - step
        let hi = u
        for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (gapOf(th, at(mid), t0 + mid) < 0) hi = mid; else lo = mid }
        const hit = at(lo)
        const s = th.at(hit, t0 + lo)
        const n = sub(hit, s)
        const k = len(n)
        return { T: lo, p: hit, v: [v[0], v[1] + g * lo], th, n: [n[0] / k, n[1] / k] }
      }
    }
    return null
  }
  const thing = (tier, id) => (cache[tier] ??= things(tier)).find((x) => x.id === id)
  return { fly, thing, things: (tier) => (cache[tier] ??= things(tier)) }
}
