import { lens } from './src/scenes/pinball/s02/lens'
for (const n of [466, 469, 471]) console.log(n, JSON.stringify(lens({ n } as any)).slice(0, 400))
