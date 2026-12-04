// Scratch probe (never wired): the boardroom and HQ in the layout: boxes, holds, kickers, targets, drops near them.
import { table, TIER_Y } from '../../../table/layout'
const t = table as unknown as Record<string, unknown[]>
for (const [k, list] of Object.entries(t)) {
  if (!Array.isArray(list)) continue
  for (const x of list as Record<string, unknown>[]) {
    const id = String(x?.id ?? '')
    if (/boardroom|hq|revolving|corporate\.(drop|target|kick|door)/.test(id)) console.log(k, JSON.stringify(x).slice(0, 330))
  }
}
console.log('TIER_Y', TIER_Y)
