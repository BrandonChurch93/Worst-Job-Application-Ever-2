import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (let n = 380; n <= 422; n += 0.25) { const v = viewAt(take, n)!; console.log(n, JSON.stringify([v.eye, v.at, v.fov])) }
