import fs from 'node:fs'
const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const f = j.frames; const g = []
for (let i = 1; i < f.length; i++) g.push([Math.round(f[i][0] - f[i - 1][0]), f[i][2], f[i][3]])
console.log(g.map((x) => x.join('/')).join(' '))
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null }
const real = g.filter((x) => x[0] > 200)
for (const k of [0, 1]) { const a = real.filter((x) => x[2] === k).map((x) => x[0]); console.log('hold', k, 'frames', a.length, 'median', med(a), 'mean', Math.round(a.reduce((p, c) => p + c, 0) / Math.max(1, a.length)), 'min', Math.min(...a), 'max', Math.max(...a)) }
const t = j.fin.t; console.log('passes', j.fin.passes, 'sample ms', t.sample, 'n', t.samples, 'show ms', t.show, 'n', t.shows, 'idle', t.idle, t.idles)
console.log(JSON.stringify(t.calls).slice(0, 900)); console.log(JSON.stringify(j.shots.map((s) => s.mid ? s.mid.over : s.s.over)), j.errs.length, j.presses)
