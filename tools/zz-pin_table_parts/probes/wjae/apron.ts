// Scratch probe (never wired): the drawn shapes of the table over a stretch of the page, with their heights over the Street's floor.
import { fixedShapes, ZONES } from '../../../table/draw'
import { APRON_Y, BALL, TIER_Y, TH, COLS, floorZ, table } from '../../../table/layout'
const [x0, x1, y0, y1] = process.argv.slice(2, 6).map(Number) as [number, number, number, number]
const f = floorZ(2) * BALL
console.log(JSON.stringify({ BALL, TH, street: TIER_Y[2], APRON_Y, floor: floorZ(2), COLS, zones: ZONES.filter((z) => z.id === 'street' || z.id === 'apron' || z.id === 'last') }))
for (const s of fixedShapes()) {
  const a = [s.x / BALL, s.y / BALL, (s.x + s.w) / BALL, (s.y + s.h) / BALL]
  if (a[2]! < x0 || a[0]! > x1 || a[3]! < y0 || a[1]! > y1) continue
  console.log(s.id, 'part', s.part, 'kind', s.kind, 'tone', s.tone, 'across', a[0]!.toFixed(2), a[2]!.toFixed(2), 'down', a[1]!.toFixed(2), a[3]!.toFixed(2), 'over the floor', (((s.z0 ?? 0) - f) / BALL).toFixed(2), (((s.z1 ?? 0) - f) / BALL).toFixed(2), 'balls;', ((s.z0 ?? 0) - f).toFixed(0), ((s.z1 ?? 0) - f).toFixed(0), 'pixels')
}
const T = table as unknown as Record<string, unknown>
for (const k of Object.keys(T)) { const l = T[k]; if (!Array.isArray(l)) continue; for (const it of l as Record<string, unknown>[]) { const s = JSON.stringify(it); if (/drain|apron|outlet|street\.exit/.test(s)) console.log('layout', k, s.slice(0, 400)) } }
