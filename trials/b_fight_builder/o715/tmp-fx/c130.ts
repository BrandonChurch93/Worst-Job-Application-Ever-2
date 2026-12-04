const P = await import(process.cwd() + '/src/arena/wounds/plan.ts')
for (const id of [130, 131]) { const o = P.HOLES.find((q: any) => q.id === id)
console.log(id, 'dir', o.dir.toFixed(3), 'r', o.r.toFixed(1), 'at', Math.round(o.x + 960), Math.round(540 - o.y))
for (const c of P.cracksOf(o)) console.log(' ', c.born, c.pts.length, 'from', Math.round(c.pts[0].x + 960), Math.round(540 - c.pts[0].y), 'to', Math.round(c.pts.at(-1).x + 960), Math.round(540 - c.pts.at(-1).y), 'w', c.pts[0].w.toFixed(1)) }
