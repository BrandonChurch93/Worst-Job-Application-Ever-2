// dv.ts: every view of the scene's lens from the first frame to the last, as figures, to compare two files or two switch lays
import { writeFileSync } from 'node:fs'
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
const o = JSON.parse(process.argv[2] ?? '{}'), out: Record<number, unknown> = {}
for (let n = o.from ?? 0; n <= (o.to ?? 700); n++) { try { const v = viewAt(take, n); if (v) out[n] = [v.eye, v.at, v.fov] } catch { /* a frame no view holds */ } }
writeFileSync(o.out, JSON.stringify(out)); console.log('views', Object.keys(out).length)
throw new Error('DONE')
