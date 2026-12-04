const E = await import(process.cwd() + '/src/boss/fight/events.ts')
const S = await import(process.cwd() + '/src/boss/fight/score.ts')
const P = await import(process.cwd() + '/src/arena/wounds/plan.ts')
const A = await import(process.cwd() + '/src/arena/wounds/arrow.ts')
const offW = (px: number, py: number) => Math.hypot(Math.max(0, Math.abs(px - 960) - 96), Math.max(0, Math.abs(py - 372) - 16))
const offB = (px: number, py: number) => Math.hypot(Math.max(0, Math.abs(px - 960) - 90), Math.max(0, Math.abs(py - 650) - 30))
const ev = [...E.fightEvents()].map((e: any) => ({ ...e, w: offW(e.x, e.y), b: offB(e.x, e.y) }))
ev.sort((a: any, b: any) => a.w - b.w)
console.log('events', ev.length, 'nearest the words:'); for (const e of ev.slice(0, 6)) console.log(' ', e.frame, e.name, e.what ?? '', Math.round(e.x), Math.round(e.y), 'offWords', Math.round(e.w), 'offButton', Math.round(e.b))
ev.sort((a: any, b: any) => a.b - b.b)
console.log('nearest the button:'); for (const e of ev.slice(0, 4)) console.log(' ', e.frame, e.name, e.what ?? '', Math.round(e.x), Math.round(e.y), 'offWords', Math.round(e.w), 'offButton', Math.round(e.b))
// which halts shove the cracks of the slam's feet
const names = Object.keys(S).filter((k) => /bar/i.test(k)); console.log('score fns', names.join(' '))
for (const id of [130, 131]) { const o = P.HOLES.find((q: any) => q.id === id); const px = o.x + 960, py = 540 - o.y
  for (const a of A.arrowHalts()) { if (a.to < o.born) continue; const d = Math.hypot(px - a.x, py - a.y); if (d < a.gap + 64 + o.r * 2.5) console.log('hole', id, 'halt', a.from, a.to, Math.round(a.x), Math.round(a.y), 'gap', a.gap, 'from the hole', Math.round(d)) } }
