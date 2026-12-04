import { server, rollHome, steelAt, see, speedNow, blowT, W, H, P0, mouth, take } from './s1.mjs'
const inPic = (q) => q.x + q.wide / 2 > 0 && q.x - q.wide / 2 < W && q.y + q.wide / 2 > 0 && q.y - q.wide / 2 < H
console.log('the mouth in the picture:', [510, 514, 516, 517, 518, 519, 520, 521, 522, 523, 524, 525, 526, 528].map((n) => { const q = see(n, mouth); return n + ': ' + q.x.toFixed(0) + ',' + q.y.toFixed(0) }).join(' | '))
const row = (s) => {
  const r = rollHome(s)
  const home = (blowT + r.T) * 60
  const seenOn = []
  let rim517 = null, rim518 = null, rim516 = null
  for (let n = 511; n <= 526; n++) { const p = steelAt(n / 60, r); if (!p) break; const q = see(n, p); if (inPic(q)) seenOn.push(n); if (n === 516) rim516 = q.x + q.wide / 2; if (n === 517) rim517 = q.x + q.wide / 2; if (n === 518) rim518 = q.x + q.wide / 2 }
  return { s, home, seenOn, rim516, rim517, rim518, r }
}
for (const s of [speedNow, 26, 28, 30, 31, 32, 33, 34, 35, 36, 38, 40, 42, 44, 46]) { const x = row(s); console.log('speed', s.toFixed(2), 'steelHome true', x.home.toFixed(3), 'in the picture on', x.seenOn.length ? x.seenOn[0] + ' to ' + x.seenOn[x.seenOn.length - 1] + (x.seenOn.length !== x.seenOn[x.seenOn.length - 1] - x.seenOn[0] + 1 ? ' (with gaps: ' + x.seenOn.join(',') + ')' : '') : 'none', '| right rim on 516', x.rim516 === null ? 'home' : x.rim516.toFixed(0), 'on 517', x.rim517 === null ? 'home' : x.rim517.toFixed(0), 'on 518', x.rim518 === null ? 'home' : x.rim518.toFixed(0)) }
// least speed: gone (no part in the picture) on every frame from N on
for (const N of [517, 518]) {
  let lo = speedNow, hi = 80
  const gone = (s) => { const x = row(s); return x.seenOn.every((n) => n < N) }
  if (!gone(hi)) { console.log('by', N, ': not even at 80'); continue }
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (gone(m)) hi = m; else lo = m }
  const x = row(hi)
  console.log('LEAST SPEED to be gone on', N, 'and after:', hi.toFixed(2), 'balls a second (now', speedNow.toFixed(2), ', full 36): steelHome true', x.home.toFixed(3), 'frame', Math.ceil(x.home - 1e-6), '; last seen on', x.seenOn[x.seenOn.length - 1], '; v home', x.r.v.map((q) => q.toFixed(4)).join(', '))
}
// where on the road is the edge on 516, 517, 518 (the place whose right rim is at 0)
for (const n of [516, 517, 518]) { let best = null; for (let k = 0; k <= 2000; k++) { const u = k / 2000; const p = [P0[0] + (mouth[0] - P0[0]) * u, P0[1] + (mouth[1] - P0[1]) * u]; const q = see(n, p); const rim = q.x + q.wide / 2; if (rim <= 0) { best = { u, p }; break } } console.log('view of', n, ': its right rim is at the left edge when it stands at', best ? best.p.map((x) => x.toFixed(2)).join(', ') + ' (' + (best.u * Math.hypot(mouth[0] - P0[0], mouth[1] - P0[1])).toFixed(2) + ' balls from the blow)' : 'nowhere on the road') }
await server.close()
