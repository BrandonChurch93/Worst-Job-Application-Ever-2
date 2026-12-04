import { CUES, SCORE, cueFrames } from '../../fight-wt/src/boss/fight/score'
import { fightPoseIn } from '../../fight-wt/src/boss/fight/choreo'
const out: Record<string, [number, number, number]> = {}
for (const c of CUES) { const p = fightPoseIn(SCORE.base + cueFrames(c))!; out[c.at] = [Math.round(p.x), Math.round(p.y), Math.round(p.ground)] }
console.log(JSON.stringify(out))
