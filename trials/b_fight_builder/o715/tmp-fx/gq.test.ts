import { it, vi } from 'vitest'
import fs from 'node:fs'
const ON = (process.env.ON ?? '').split(',').filter(Boolean), OFF = (process.env.OFF ?? '').split(',').filter(Boolean)
vi.mock('../src/film-order.json', async (orig) => {
  const m: any = await orig(), o = JSON.parse(JSON.stringify(m.default ?? m))
  for (const k of ON) o[k].on = true
  for (const k of OFF) o[k].on = false
  return { default: o }
})
it('g', async () => {
  if (process.env.RESET) vi.resetModules()
  const { BLOWS } = await import('../src/cursor/film/blows')
  const { frameAt, SCORE } = await import('../src/boss/fight/score') as any
  const { hullPointAt } = await import('../src/boss/film/top')
  const { fightContacts } = await import('../src/boss/fight/choreo') as any
  const order = (await import('../src/film-order.json')).default as any
  type V = [number, number, number]
  const BOXES: Record<string, number[]> = { shield: [150, 197, 70, 91, 141], helm: [57, 151, 47, 134, 237], coil: [-50, 42, 27, 131, 186], breech: [-165, -50, 30, 131, 189], hull: [-113, 113, 49, 91, 131] }
  const gap = (q: V): number => Math.min(...Object.values(BOXES).map(([f0, f1, half, z0, z1]) => Math.hypot(Math.max(f0! - q[0], 0, q[0] - f1!), Math.max(Math.abs(q[1]) - half!, 0), Math.max(z0! - q[2], 0, q[2] - z1!))))
  const det = (a: V, b: V, c: V): number => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])
  const drawn = (f: number, p: V): V => {
    const o = hullPointAt(f, 0, 0, 0), ax = ([[100, 0, 0], [0, 100, 0], [0, 0, 100]] as const).map(([a, b, c]) => { const q = hullPointAt(f, a, b, c); return [q[0] - o[0], q[1] - o[1], q[2] - o[2]] as V })
    const d: V = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], col = (a: V, b: V, c: V): number => det([a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]), m = col(ax[0]!, ax[1]!, ax[2]!)
    return [col(d, ax[1]!, ax[2]!) / m * 100, col(ax[0]!, d, ax[2]!) / m * 100, col(ax[0]!, ax[1]!, d) / m * 100]
  }
  const bars = ['44.1', '44.2', '44.2e', '44.2+', '44.2a', '44.3', '46.1', '46.2', '46.3', '47.1', '47.2+', '47.4', '48.1', '48.3', '52.3', '55.3', '63.4', '65.1', '65.3']
  const OWED = new Set([...bars.map((b) => frameAt(b)), ...BLOWS.filter((b: any) => b.kind === 'blast').map((b: any) => b.frame)])
  const rows = BLOWS.filter((b: any) => !OWED.has(b.frame)).map((b: any) => { const o = hullPointAt(b.frame, 0, 0, 0); return `${b.frame} ${b.kind} at (${b.x}, ${b.y}, ${b.z}): gap ${gap(drawn(b.frame, [b.x, b.y, b.z])).toFixed(1)}; boss origin (${o.map((v: number) => v.toFixed(1)).join(', ')})` })
  const FC: any = await import('../src/film-clock'), BA: any = await import('../src/boss/film/blows-answer')
  const scan: string[] = []; for (let f = 8700; f <= 9500; f++) { const g = gap(drawn(f, [783, 608, 93])); if (g <= 14) scan.push(`${f}:${g.toFixed(0)}`) }
  const places = [8900, 9000, 9030, 9039, 9045, 9063, 9097, 9200, 9439].map((f) => `${f}:(${hullPointAt(f, 0, 0, 0).map((v: number) => v.toFixed(0)).join(',')})`).join(' ')
  const clock = { FIGHT_LONG: FC.FIGHT_LONG, FIGHT_ON: FC.FIGHT_ON, FIGHT_EXTRA: FC.FIGHT_EXTRA, FIGHT_BEFORE: FC.FIGHT_BEFORE, blowFile9039: BA.blowFile?.(9039), fileFilm9039: FC.fileFilm(9039), fightFilm9039: FC.fightFilm(9039), fightOwn9039: FC.fightOwn(9039) }
  const cand = [9039, FC.fileFilm(9039), FC.fightFilm(9039), FC.fightOwn(9039), FC.fileFilm(9039 + FC.FIGHT_BEFORE), 9039 + FC.FIGHT_BEFORE, 9039 - FC.FIGHT_BEFORE, FC.fightFilm(9039) - FC.FIGHT_BEFORE]
  const cands = cand.map((f: number) => { const o = hullPointAt(f, 0, 0, 0); return `${f}: gap ${gap(drawn(f, [783, 608, 93])).toFixed(1)} origin (${o.map((v: number) => v.toFixed(1)).join(', ')})` })
  const near: string[] = []; for (let f = 8700; f <= 10600; f++) { const o = hullPointAt(f, 0, 0, 0), g = gap(drawn(f, [783, 608, 93])); if (g <= 14 && Math.abs(o[0] - 836.1) < 12 && Math.abs(o[1] - 542.4) < 6) near.push(`${f}:${g.toFixed(1)}`) }
  const SC: any = await import('../src/boss/fight/score')
  const bf = BA.blowFile ? BA.blowFile(9039) : null, viaFile = bf === null ? null : { file: bf, backToOwn: SC.fightClock(bf), gap: gap(drawn(bf, [783, 608, 93])), origin: hullPointAt(bf, 0, 0, 0) , clockOf9039: SC.fightClock(9039) }
  const fileAll = BA.blowFile ? BLOWS.filter((b: any) => !OWED.has(b.frame)).map((b: any) => `${b.frame}->file ${BA.blowFile(b.frame)}: gap ${gap(drawn(BA.blowFile(b.frame), [b.x, b.y, b.z])).toFixed(1)}`) : null
  const inv: string[] = []; for (let f = 8000; f <= 9500; f += 0.125) { const own = SC.fightClock(f); if (Math.abs(own - 9039) < 0.51) { const o = hullPointAt(f, 0, 0, 0); inv.push(`file ${f} -> own ${own.toFixed(2)}: gap ${gap(drawn(f, [783, 608, 93])).toFixed(1)} origin (${o.map((v: number) => v.toFixed(1)).join(', ')})`) } }
  const map = [8868, 8900, 8927, 9000, 9039, 9100].map((f) => `${f}->${SC.fightClock(f).toFixed(1)}`).join(' ')
  const asFilm = BLOWS.filter((b: any) => !OWED.has(b.frame)).map((b: any) => { const own = b.frame + FC.FIGHT_BEFORE, file = FC.fileFilm(own); FC.setPlayedFrame(own, own); try { const o = hullPointAt(file, 0, 0, 0); return `own ${b.frame} set as the played frame, file ${file}, clock gives ${SC.fightClock(file)}: gap ${gap(drawn(file, [b.x, b.y, b.z])).toFixed(1)} origin (${o.map((v: number) => v.toFixed(1)).join(', ')})` } finally { FC.setPlayedFrame(null) } })
  const made = fightContacts().filter((c: any) => c.kind !== 'parry')
  const out = { switches: Object.fromEntries(Object.entries(order).filter(([, v]: any) => v && typeof v === 'object' && 'on' in v).map(([k, v]: any) => [k, v.on])), base: SCORE.base, owedFrames: bars.map((b) => `${b}=${frameAt(b)}`).join(' '), blows: BLOWS.length, contactsSameFrames: made.length === BLOWS.length && made.every((c: any, n: number) => c.frame === BLOWS[n]!.frame), notOwed: rows, scan: scan.join(' '), places, clock, asFilm, inv, map, viaFile, fileAll, cands, near: near.join(' ') }
  fs.writeFileSync(process.env.OUTP!, JSON.stringify(out, null, 1))
})
