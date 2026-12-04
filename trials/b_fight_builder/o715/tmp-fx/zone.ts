import { slabCarry } from '/home/user/workspace/wja-scratch/c8/fight-join/src/arena/lava/slabs'
function floorHigh(x: number, y: number, frame: number): number { let px = x, py = y; for (let n = 0; n < 2; n++) { const a = slabCarry(px, py, frame); px += x - a.x - 960; py += y - 540 + a.y } return slabCarry(px, py, frame).z }
for (const [a, b] of [[9434, 9456], [9456, 9546], [9560, 9601]] as const) {
  console.log('frames', a, b, ' (max |h| over the span; x 1100..1360 step 20)')
  for (let y = 330; y <= 430; y += 10) { const row: string[] = []; for (let x = 1100; x <= 1360; x += 20) { let m = 0; for (let f = a; f < b; f += 3) m = Math.max(m, Math.abs(floorHigh(x, y, f))); row.push(m.toFixed(0).padStart(3)) } console.log(y, row.join(' ')) }
}
