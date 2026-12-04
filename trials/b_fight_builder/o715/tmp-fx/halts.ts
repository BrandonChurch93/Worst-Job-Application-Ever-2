const { arrowHalts } = await import(process.cwd() + '/src/arena/wounds/arrow.ts')
const { CUE } = await import(process.cwd() + '/src/boss/film/cues.ts')
console.log('ROUND2', CUE.ROUND2, 'ARMS', CUE.ARMS)
for (const h of arrowHalts()) console.log(h.from, h.to, Math.round(h.x), Math.round(h.y), h.gap, Math.round(Math.hypot(h.x - 960, h.y - 360)))
