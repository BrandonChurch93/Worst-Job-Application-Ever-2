// SCRATCH: the throw from HQ's roof at 10 of 10 under 73.5 alone. Heights over Corporate's floor (roof 4), places down the page; R 0.5.
const G = 73.5, V = 36, R = 0.5, front = 19.75, roof = 4
const fly = (y0, h0, deg, hEnd) => { const a = (deg * Math.PI) / 180; const vh = V * Math.cos(a), vz = V * Math.sin(a); const T = (vz + Math.sqrt(vz * vz + 2 * G * (h0 - hEnd))) / G
  // least distance from his centre to the roof's front edge (the corner at front, roof) and whether his centre is inside the house's box
  let least = 9, inside = 0
  for (let i = 0; i <= 4000; i++) { const t = (T * i) / 4000; const y = y0 + vh * t, h = h0 + vz * t - 0.5 * G * t * t; const dy = Math.max(0, y - front), dh = Math.max(0, h - roof); const d = y <= front && h <= roof ? -Math.min(front - y, roof - h) : Math.hypot(dy, dh); least = Math.min(least, d) }
  return { deg, frames: +(T * 60).toFixed(1), lands: +(y0 + vh * T).toFixed(2), top: +(h0 + (vz > 0 ? (vz * vz) / (2 * G) : 0)).toFixed(2), atTop: +(vh / 3.6).toFixed(2), ground: +(vh / 3.6).toFixed(2), whole: +(Math.hypot(vh, vz - G * T) / 3.6).toFixed(2), clearOfHouse: +(least - R).toFixed(2) } }
console.log('from the roof\'s lid at its front (centre 19.25 down, half a ball over the roof), to Corporate\'s floor:')
for (const d of [-45, -30, -23, -10, 0, 10, 45, 79.6, 85]) console.log(JSON.stringify(fly(19.25, 4.5, d, 0)))
console.log('from the roof\'s middle (18.6), centre at roof level, to Corporate\'s floor:')
for (const d of [-45, -40, -50]) console.log(JSON.stringify(fly(18.6, 4, d, 0)))
console.log('level from the lid, down to the Office\'s floor (1 lower):', JSON.stringify(fly(19.25, 4.5, 0, -1)))
// the angle that lands him half a ball above the carpet's foot (22.05) from the middle at roof level
let lo = -80, hi = -10; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (fly(18.6, 4, m, 0).lands < 22.05) lo = m; else hi = m } console.log('to the carpet\'s foot less half a ball:', JSON.stringify(fly(18.6, 4, lo, 0)), 'degrees', lo.toFixed(2))
