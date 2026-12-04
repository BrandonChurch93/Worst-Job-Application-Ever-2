// SCRATCH PROBE of the wreck helper (never committed): in the walk's view, where the ground is the join's kept ground, and how warm the cut's band is (the bed's light lies only where it is warm).
import { it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
it('prints', async () => {
  await import('../src/film/fight')
  const k = await import('../src/arena/wounds/kept') as Record<string, any>
  const s = await import('../src/arena/wounds/stuff') as Record<string, any>
  const p = await import('../src/arena/wounds/furrow') as Record<string, any>
  const line = (p.furrow ?? s.furrow)() as { x: number; y: number }[]
  const a = line[0]!, b = line[line.length - 1]!, blast = { x: a.x, y: a.y, z: b.x, w: b.y }
  const B = s.BAND, lip = Number(process.env.ZLIP ?? B.lip)
  console.log('blast line arena', JSON.stringify(blast), 'lip', lip, 'BAND', JSON.stringify(B))
  const sm = (e0: number, e1: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t) }
  const z = k.keptZone(), mx = z.button[0], my = z.button[1]
  const dx = blast.z - blast.x, dy = blast.w - blast.y, long = Math.hypot(dx, dy), nx = dx / long, ny = dy / long
  const warmAt = (x: number, y: number): number => {
    const along = (x - mx) * nx + (y - my) * ny, taper = s.bandAt(along), wide = lip + B.more * taper
    const broken = wide * B.edge - s.reachOf(x, y, blast, lip, 1)
    return (1 - sm(wide * 0.45, wide * B.edge - 12, broken)) * (0.55 + 0.45 * Math.sqrt(taper))
  }
  const rows: string[] = [], rows2: string[] = []
  for (let fy = 200; fy <= 530; fy += 10) {
    let r = String(fy).padStart(4) + ' ', r2 = r
    for (let fx = 330; fx <= 950; fx += 10) {
      const x = fx + 300 - 960, y = 540 - (fy + 270)
      const n = k.keptNew(x, y, 1), w = warmAt(x, y), d = k.keptOff(x, y)
      r += n < 0.05 ? '.' : n < 0.95 ? '+' : '#'
      r2 += n < 0.5 ? '.' : String(Math.min(9, Math.floor(w * 10 * Math.min(1, Math.max(0, d / 70)))))
    }
    rows.push(r); rows2.push(r2)
  }
  console.log('NEW GROUND (#) / the join\'s kept ground (.) / the soft edge (+), film px x 330..950 by 10 (62 columns), y by 10:\n' + rows.join('\n'))
  console.log('WARMTH OF THE BAND times the bite by the kept ground, tenths (. kept ground):\n' + rows2.join('\n'))
  { let h = '     '; for (let fx = 700; fx <= 900; fx += 10) h += String(fx).padStart(4); console.log('keptOff px (film px), then the reach inside the scorch edge px:\n' + h)
    for (let fy = 440; fy <= 530; fy += 10) { let r = String(fy).padStart(4) + ' ', q = r; for (let fx = 700; fx <= 900; fx += 10) { const x = fx - 660, y = 270 - fy; r += String(Math.round(k.keptOff(x, y))).padStart(4); q += String(Math.round(s.reachOf(x, y, blast, lip, 1))).padStart(4) } console.log(r + '   |' + q) } }
  for (const [x, y] of [[84, -218], [60, -218], [108, -218], [84, -208], [84, -228], [152, -190], [140, -190], [165, -190], [202, -179], [185, -179], [220, -179], [202, -173], [202, -186], [80, -233], [181, -189], [41, 32], [-29, 20], [-100, -215], [185, -170], [179, 21]]) console.log('arena', x, y, 'film', x + 660, 270 - y, 'keptOff', k.keptOff(x, y).toFixed(0), 'new', k.keptNew(x, y, 1).toFixed(2), 'warm', warmAt(x, y).toFixed(2))
})
