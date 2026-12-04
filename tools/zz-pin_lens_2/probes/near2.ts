import { table, TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const Y2 = TIER_Y[2]!
const t = table as unknown as Record<string, unknown>
console.log(Object.keys(t).join(' '))
for (const k of Object.keys(t)) { const v = t[k]; if (!Array.isArray(v)) continue
  for (const e of v as Record<string, unknown>[]) { const s = JSON.stringify(e); if (!e || typeof e !== 'object') continue
    const nums = (s.match(/-?\d+\.?\d*/g) ?? []).map(Number)
    // any coordinate pair near x 12.5..17, page y Y2+0.5..Y2+4
    let near = false
    for (let i = 0; i + 1 < nums.length; i++) if (nums[i]! >= 12.8 && nums[i]! <= 17 && nums[i + 1]! >= Y2 + 0.3 && nums[i + 1]! <= Y2 + 4.2) near = true
    if (near) console.log(k, s.slice(0, 230)) } }
