import fs from 'node:fs'
import { createRequire } from 'node:module'
const req = createRequire('/home/user/workspace/wjae/')
const name = process.argv[2]
const R = (await import(req.resolve(name))).default
await R.init()
const load = (f) => { const s = JSON.parse(fs.readFileSync(f)).to.page.m.snap; return R.World.restoreSnapshot(Uint8Array.from(Buffer.from(s, 'base64'))) }
const a = load('/tmp/js-old.json'), b = load('/tmp/js-new.json')
const dump = (w) => { const o = []; w.forEachRigidBody((r) => { const t = r.translation(), v = r.linvel(); o.push({ h: r.handle, t: [t.x, t.y, t.z ?? 0], v: [v.x, v.y, v.z ?? 0], rot: JSON.stringify(r.rotation()), av: JSON.stringify(r.angvel()), sleep: r.isSleeping(), en: r.isEnabled(), type: r.bodyType() }) }); return o }
const A = dump(a), B = dump(b)
console.log('bodies', A.length, B.length, 'colliders', a.colliders.len(), b.colliders.len(), 'joints', a.impulseJoints.len(), b.impulseJoints.len())
let diff = 0
const key = (x) => JSON.stringify([x.t, x.v, x.rot, x.av, x.en, x.type])
const mapB = new Map(B.map((x) => [x.h, x]))
for (const x of A) { const y = mapB.get(x.h); if (!y) { console.log('handle missing in new', x.h); diff++; continue } if (key(x) !== key(y)) { diff++; if (diff < 12) console.log('body', x.h, key(x).slice(0, 150), '->', key(y).slice(0, 150)) } if (x.sleep !== y.sleep) console.log('sleep differs', x.h, x.sleep, y.sleep) }
console.log('bodies whose place, turn, speed, kind or enabled differs:', diff)
console.log('timestep', a.timestep, b.timestep)
