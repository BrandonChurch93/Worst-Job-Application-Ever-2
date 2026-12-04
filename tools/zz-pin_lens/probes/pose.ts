import { lensAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (const n of process.argv.slice(2).map(Number)) console.log(n, JSON.stringify(lensAt(n)))
