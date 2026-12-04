import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
import { table } from '/home/user/workspace/wja-view/src/table/layout.ts'
for (let n = 652; n <= 664; n++) { const b = ballAt(n) as any; console.log(n, b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2), JSON.stringify(b).slice(0,160)) }
for (const r of (table as any).rails.filter((r: any) => r.id.startsWith('chute.'))) console.log(r.id, JSON.stringify(r.points[0]), JSON.stringify(r.points[r.points.length-1]))
