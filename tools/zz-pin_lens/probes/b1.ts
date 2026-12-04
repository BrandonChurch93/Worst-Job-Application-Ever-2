import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (const n of [0,2,4,6,8,10,12,13,14,15,16,18,20,24,30,36,40,50,60,70,80,90,100,110,120,130,140,145,148,149,150,151,152]) { const p = take.ballAt(n); console.log(n, p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2)) }
