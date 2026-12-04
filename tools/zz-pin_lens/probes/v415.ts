import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (const n of [414, 415, 415.5, 416]) { const v = viewAt(take, n)!; console.log(n, 'eye', v.eye.map((x) => +x.toFixed(4)).join(', '), '| at', v.at.map((x) => +x.toFixed(4)).join(', '), '| fov', v.fov, '| sharp', (v.sharp as number[]).map((x) => +x.toFixed(3)).join(', ')) }
