import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
const [a,b,s]=process.argv.slice(2).map(Number)
for (let n=a;n<=b;n+=s){const p=take.ballAt(n);console.log(n,p.x.toFixed(2),p.y.toFixed(2),p.z.toFixed(2),p.st)}
