import { it, vi } from 'vitest'
vi.mock('../src/arena/wounds/arrow', async (orig) => {
  const m: any = await orig()
  const real = m.arrowHalts()
  const list = real.filter((h: any) => !(Math.abs(h.x - 754.139) < 0.01 && Math.abs(h.y - 418) < 0.01))
  ;(globalThis as any).__halts = [real.length, list.length]
  const out: any = { ...m }
  for (const k of Object.keys(m)) if (typeof m[k] === 'function' && k !== 'withRests') out[k] = (...a: any[]) => m.withRests(list, () => m[k](...a))
  return out
})
import fs from 'node:fs'
it('tr', async () => {
  const P: any = await import('../src/arena/wounds/plan'), Ft: any = await import('../src/arena/wounds/feet'), H: any = await import('../src/arena/wounds/heave'), Cu: any = await import('../src/arena/wounds/cuts'), L: any = await import('../src/arena/layout'), K: any = await import('../src/arena/clear')
  const W: any[] = [], Lu: any[] = [], errs: string[] = []
  const tryIt = (name: string, fn: () => void): void => { try { fn() } catch (e) { errs.push(`${name}: ${String(e).slice(0, 120)}`) } }
  P.HOLES.forEach((o: any, n: number) => { tryIt('wedgesOf', () => P.wedgesOf(o, n).forEach((w: any, j: number) => W.push({ id: `hole${n}.wedge${j}`, w }))); tryIt('rubbleOf', () => P.rubbleOf(o, n).forEach((l: any, j: number) => Lu.push({ id: `hole${n}.lump${j}`, l }))) })
  const foot = P.HOLES.findIndex((o: any) => o.kind === 'slam')
  if (foot >= 0) {
    tryIt('slamPlates', () => P.slamPlates(foot).forEach((w: any, j: number) => W.push({ id: `slamPlate${j}`, w })))
    tryIt('slamRubble', () => P.slamRubble(foot).forEach((l: any, j: number) => Lu.push({ id: `slamRubble${j}`, l })))
    tryIt('slamNear', () => P.slamNear(foot).forEach((l: any, j: number) => Lu.push({ id: `slamNear${j}`, l })))
    tryIt('heaveSlabs', () => H.heaveSlabs(foot).forEach((w: any, j: number) => W.push({ id: `heaveSlab${j}`, w })))
    tryIt('heaveRocks', () => H.heaveRocks(foot).forEach((l: any, j: number) => Lu.push({ id: `heaveRock${j}`, l })))
    tryIt('slamFront', () => P.slamFront(foot).forEach((w: any, j: number) => W.push({ id: `slamFront${j}`, w })))
  }
  tryIt('trench', () => { const line = P.trench(); P.trenchRubble(line).forEach((l: any, j: number) => Lu.push({ id: `trenchRubble${j}`, l })) })
  tryIt('stumps', () => Cu.pillarCuts().forEach((c: any, i: number) => Cu.stumpRubble(c).forEach((l: any, j: number) => Lu.push({ id: `stump${i}.lump${j}`, l }))))
  const page = (x: number, y: number): [number, number] => [Math.round(x + L.PAGE.w / 2), Math.round(L.PAGE.h / 2 - y)]
  const out: Record<string, unknown> = {}
  for (const { id, w } of W) { const born = w.from ?? P.HOLES[w.hole]?.born ?? Infinity; const t = Ft.plateTrod(w, born); out[id] = { kind: 'plate', page: page(w.x, w.y), long: Math.round(w.long), wide: Math.round(w.wide), tipDeg: Math.round(w.tip * 57.3), top: Math.round(Ft.plateTop(w, 1)), born: born === Infinity ? 'never' : born, trod: t === Infinity ? 'never' : t, offKept: Math.round(K.offKept(...page(w.x, w.y))) } }
  for (const { id, l } of Lu) { const t = Ft.pieceTrod(l); out[id] = { kind: 'piece', page: page(l.x, l.y), size: Math.round(l.size), high: Math.round(Ft.pieceHigh(l)), born: l.born, trod: t === Infinity ? 'never' : t, offKept: Math.round(K.offKept(...page(l.x, l.y))) } }
  const feet = Ft.footfalls().map((f: any) => `${f.frame} ${f.file} ${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.high.toFixed(2)}`)
  fs.writeFileSync(process.env.OUTP!, JSON.stringify({ halts: (globalThis as any).__halts, errs, plates: W.length, pieces: Lu.length, things: out, feet }))
})
