import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
let bad = 0, none = 0
for (let n = 0; n < 993; n++) { try { const v = viewAt(take, n); if (!v) none++; else if (![...v.eye, ...v.at, v.fov].every(Number.isFinite)) bad++ } catch (e) { bad++; console.log(n, String(e).slice(0, 80)) } }
console.log('bad', bad, 'none', none)
