// Scratch probe (never wired): every shape of the whole picture's draw list about him on a frame after a name, table and effects alike,
// counted by part, with the ids of those that are not the table's own.
import { scene } from '../index'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
const n = at(process.argv[2]!) + Number(process.argv[3])
const reach = Number(process.argv[4] ?? 1.5)
const b = ballAt(n) as any
const list = (scene.frameAt(n) as any).frame.list as any[]
console.log('shapes', list.length, 'he', b.x.toFixed(2), b.y.toFixed(2))
const byPart: Record<string, number> = {}
for (const s of list) {
  const cx = (s.x + s.w / 2) / BALL, cy = (s.y + s.h / 2) / BALL
  const d = Math.hypot(Math.max(0, Math.abs(cx - b.x) - s.w / 2 / BALL), Math.max(0, Math.abs(cy - b.y) - s.h / 2 / BALL))
  if (d > reach) continue
  byPart[s.part] = (byPart[s.part] ?? 0) + 1
  if (!String(s.part).startsWith('table-') && !String(s.part).startsWith('model') || s.part === 'table-lights') console.log(' ', s.part, '|', s.id, '|', s.kind, '| mid', cx.toFixed(2), cy.toFixed(2), '| size', (s.w / BALL).toFixed(2), (s.h / BALL).toFixed(2), '| z', ((s.z0 ?? 0) / BALL).toFixed(2), '| v', JSON.stringify((s.v ?? []).map((q: number) => Math.round(q * 100) / 100)).slice(0, 160))
}
console.log(JSON.stringify(byPart))
