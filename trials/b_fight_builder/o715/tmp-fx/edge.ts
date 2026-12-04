import { slabCarry } from '/home/user/workspace/wja-scratch/c8/fight-join/src/arena/lava/slabs'
function floorHigh(x: number, y: number, frame: number): number { let px = x, py = y; for (let n = 0; n < 2; n++) { const a = slabCarry(px, py, frame); px += x - a.x - 960; py += y - 540 + a.y } return slabCarry(px, py, frame).z }
for (const [f, y] of [[9440, 374], [9450, 374], [9470, 350], [9500, 350], [9520, 352], [9575, 347], [9590, 347], [9383, 625], [9140, 391], [9155, 391]] as const) {
  const row: string[] = []
  for (let x = 1080; x <= 1500; x += 20) row.push(x + ':' + floorHigh(x, y, f).toFixed(0))
  console.log(f, 'y', y, row.join(' '))
}
for (const f of [9440, 9500, 9575]) { const row: string[] = []; for (let y = 250; y <= 450; y += 20) row.push(y + ':' + floorHigh(1300, y, f).toFixed(0) + '/' + floorHigh(1240, y, f).toFixed(0)); console.log(f, 'x 1300/1240', row.join(' ')) }
