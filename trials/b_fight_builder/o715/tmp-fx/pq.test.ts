import { it } from 'vitest'
import fs from 'node:fs'
import * as C from '../src/boss/fight/choreo'
it('p', () => { const o: any = {}; for (let f = 9040; f <= 9445; f++) { const p = (C as any).fightPoseIn(f), q = (C as any).fightPlaceIn(f); o[f] = p ? [q, p.floor ?? null, p.ground ?? null, p.x, p.y] : null } fs.writeFileSync(process.env.OUTP!, JSON.stringify(o)) })
