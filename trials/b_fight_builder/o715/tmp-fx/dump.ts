const P = await import(process.cwd() + '/src/arena/wounds/plan.ts')
const H = await import(process.cwd() + '/src/arena/wounds/heave.ts')
const F = await import(process.cwd() + '/src/arena/wounds/furrow.ts')
const C = await import(process.cwd() + '/src/arena/wounds/cuts.ts')
const off = (px: number, py: number) => Math.hypot(Math.max(0, Math.abs(px - 960) - 96), Math.max(0, Math.abs(py - 372) - 16))
const R = +(process.env.R ?? 170)
const out: string[] = []
const put = (kind: string, it: any) => {
  if (it.pts) { for (const p of it.pts) { const d = off(p.x + 960, 540 - p.y); if (d < R) { out.push(`${kind} crack born ${Math.round(it.born)} lip ${!!it.lip} hot ${it.hot} pt ${Math.round(p.x + 960)},${Math.round(540 - p.y)} w ${p.w?.toFixed?.(1)} d ${Math.round(d)}`) } } return }
  if (typeof it.x !== 'number') return
  const d = off(it.x + 960, 540 - it.y)
  if (d < R) out.push(`${kind} ${Math.round(it.x + 960)},${Math.round(540 - it.y)} d ${Math.round(d)} ` + ['born', 'from', 'gone', 'long', 'wide', 'thick', 'tip', 'size', 'r', 'half', 'deep', 'lip'].filter((k) => it[k] !== undefined).map((k) => `${k} ${typeof it[k] === 'number' ? +it[k].toFixed(2) : it[k]}`).join(' '))
}
const run = (kind: string, fn: () => any) => { try { const v = fn(); if (Array.isArray(v)) for (const it of v) put(kind, it.puff ?? it.at ?? it) } catch (e: any) { out.push(`${kind} ERR ${String(e.message).slice(0, 80)}`) } }
const foot = P.HOLES.findIndex((o: any) => o.kind === 'slam')
P.HOLES.forEach((o: any, n: number) => { run('wedgesOf' + o.id, () => P.wedgesOf(o, n)); run('cracksOf' + o.id, () => P.cracksOf(o)); run('rubbleOf' + o.id, () => P.rubbleOf(o, n)) })
run('slamCracks', () => P.slamCracks()); run('slamPlates', () => P.slamPlates(foot)); run('slamRubble', () => P.slamRubble(foot)); run('slamNear', () => P.slamNear(foot)); run('slamFront', () => P.slamFront(foot))
run('heaveSlabs', () => H.heaveSlabs(foot)); run('heaveRocks', () => H.heaveRocks(foot))
const line = P.trench(); run('trench', () => line); run('trenchRubble', () => P.trenchRubble(line)); run('trenchGlass', () => P.trenchGlass(line)); run('trenchMolten', () => P.trenchMolten(line))
for (const k of Object.keys(F)) if (/^furrow[A-Z]/.test(k) && typeof F[k] === 'function' && F[k].length === 0) run(k, () => F[k]())
run('furrow', () => F.furrow())
for (const k of Object.keys(P)) if (typeof P[k] === 'function' && P[k].length === 0 && !/^(trench|slamCracks|slamHalt)$/.test(k)) run('plan.' + k, () => P[k]())
run('pillarCuts', () => C.pillarCuts()); run('stump', () => C.pillarCuts().flatMap((c: any) => C.stumpRubble(c)))
console.log(out.join('\n'))
