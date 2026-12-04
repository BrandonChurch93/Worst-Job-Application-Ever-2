import { take, viewAt, shotAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
const [a, b] = process.argv.slice(2).map(Number)
for (let n = a!; n <= b!; n += 0.25) { const v = viewAt(take, n)!; console.log(n.toFixed(2), shotAt(take, n)!.view, v.eye.map((q) => q.toFixed(3)).join(','), v.at.map((q) => q.toFixed(3)).join(',')) }
