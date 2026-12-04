import { words } from '../../../shell/words'
import { table, TIER_Y } from '../../../table/layout'
for (const id of ['street.firehouse', 'street.bank', 'street.mom']) { const m = table.models.find((x) => x.id === id)!; let w = '?'; try { w = words(m.sign!, '') } catch (e) { w = 'ERR ' + (e as Error).message } console.log(id, JSON.stringify(w), 'px', m.signPx ?? 32, 'box', m.box[0], (m.box[1] - TIER_Y[2]!).toFixed(2), m.box[2], m.box[3], 'h', m.h) }
console.log(table.openings.filter((o) => /street\.(firehouse\.foot|outlane\.left|inlane\.left)/.test(o.id)).map((o) => `${o.id} ${o.a[0]},${(o.a[1] - TIER_Y[2]!).toFixed(2)} to ${o.b[0]},${(o.b[1] - TIER_Y[2]!).toFixed(2)}`))
console.log(table.posts.filter((p) => p.id.startsWith('street.lane.post')).map((p) => `${p.id} ${p.c[0]},${(p.c[1] - TIER_Y[2]!).toFixed(2)} r ${p.r}`))
console.log(table.targets.filter((t) => t.id.startsWith('street.bank.drop')).map((t) => `${t.id} ${t.box[0]},${(t.box[1] - TIER_Y[2]!).toFixed(2)},${t.box[2]},${t.box[3].toFixed(2)}`))
console.log(table.segs.filter((s) => s.tier === 2 && /left/.test(s.id) && /lane|outlane|inlane/.test(s.id)).map((s) => `${s.id} ${s.kind ?? ''} ${s.a[0]},${(s.a[1] - TIER_Y[2]!).toFixed(2)} to ${s.b[0]},${(s.b[1] - TIER_Y[2]!).toFixed(2)}`))
