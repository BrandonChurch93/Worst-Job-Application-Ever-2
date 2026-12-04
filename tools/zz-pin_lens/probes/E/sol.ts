import * as C from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { table, floorZ, BALL } from '/home/user/workspace/wjae/src/table/layout'
console.log(Object.keys(C)); console.log(Object.keys(table)); console.log('floor2', floorZ(2), 'BALL', BALL)
const t = table as any
for (const k of Object.keys(t)) { const v = t[k]; if (Array.isArray(v)) for (const o of v) { const s = JSON.stringify(o); if (/street/.test(s) && /sling|garage|wall|police|inlane|outlane|highway/.test(s)) console.log(k, s.slice(0, 260)) } }
