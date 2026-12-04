const root = process.cwd() + '/'
const { floorHigh } = await import(root + 'src/boss/finish/acting.ts')
for (let y = 220; y <= 400; y += 15) { let s = ''; for (let x = 560; x <= 900; x += 20) s += floorHigh(x, y, 10000).toFixed(0).padStart(4); console.log(String(y).padStart(4), s) }
// whole arena, coarse, at 10000: where is it lower than -15 or higher than 15
const bad: string[] = []
for (let y = 120; y <= 980; y += 40) { let s = ''; for (let x = 100; x <= 1820; x += 40) { const h = floorHigh(x, y, 10000); s += h < -15 ? 'v' : h > 15 ? '^' : '.' } bad.push(String(y).padStart(4) + ' ' + s) }
console.log(bad.join('\n'))
