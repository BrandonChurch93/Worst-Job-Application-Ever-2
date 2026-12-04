import { test } from 'vitest'
import { table, TIER_Y, TH, BALL, floorZ, PLUNGER, APRON_Y, MARQUEE_Y, MARQUEE_H, PORT, OUTLET, LAST_Y, PAGE_H } from '../home/user/workspace/repo/src/table/layout'
test('probe', () => {
  console.log(JSON.stringify({ TIER_Y, TH, BALL, fz: [0,1,2].map(floorZ), PLUNGER, APRON_Y, MARQUEE_Y, MARQUEE_H, PORT, OUTLET, LAST_Y, PAGE_H }))
  for (const r of table.rails) if (['feed','launch'].includes(r.id)) console.log(r.id, r.speed, JSON.stringify(r.points.map(p=>p.map(v=>+v.toFixed(2)))))
  console.log(JSON.stringify(table.bumpers))
  console.log(JSON.stringify(table.slings.filter(s=>s.tier===0)))
  console.log(JSON.stringify(table.flippers))
  console.log(JSON.stringify(table.holds))
  console.log(JSON.stringify(table.models.map(m=>[m.id,m.part,m.box.map(v=>+v.toFixed(2)),m.h])))
  console.log([...new Set(table.lamps.map(l=>l.group))])
})
