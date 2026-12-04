// Fight helper's own sight tool: the figure's points at a list of frames, as numbers, for a line sketch (no render). Run from the worktree:
//   npx vite-node ../fight/tools/sk.ts OUT.json 8868 8925 ...   (or a range a-b/step)
import { writeFileSync } from 'node:fs'
import { fightPoseAt, bossAt, fightContacts } from '../../fight-join/src/boss/fight/choreo'
import { CUES, SCORE } from '../../fight-join/src/boss/fight/score'
const OUTLINE: [number, number][] = [[0, 0], [0, 16.2], [3.9, 12.6], [6.9, 19], [9.6, 17.8], [6.7, 11.6], [11.8, 11.6]]
const U = 70 / 19, PIV = [4.7, 16.5], SH = [[1.6, 10.6], [7.0, 10.6]], HP = [[1.3, 14.4], [7.9, 17.3]]
const [out, ...rest] = process.argv.slice(2)
const frames: number[] = []
for (const r of rest) {
  const m = /^(\d+)-(\d+)(?:\/(\d+))?$/.exec(r)
  if (m) for (let f = +m[1]!; f <= +m[2]!; f += +(m[3] ?? 1)) frames.push(f)
  else frames.push(+r)
}
const rows = frames.map((f) => {
  const p = fightPoseAt(f)
  if (!p) return { f, none: true }
  const k = p.scale ?? 1
  const pt = (fx: number, fy: number, fz = 0): [number, number, number] => [p.x + k * fx, p.ground + k * fy, p.y + k * fz]
  const body = (ox: number, oy: number): [number, number, number] => {
    const dx = (ox - PIV[0]!) * U, dy = (PIV[1]! - oy) * U * p.stretch, c = Math.cos(p.lean), n = Math.sin(p.lean)
    return pt(p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c)
  }
  const cue = [...CUES].reverse().find((c) => SCORE.base + c.d <= f)
  return {
    f, x: p.x, y: p.y, ground: p.ground, lean: p.lean, outline: OUTLINE.map((o) => body(o[0], o[1])), sh: SH.map((o) => body(o[0]!, o[1]!)), hp: HP.map((o) => body(o[0]!, o[1]!)),
    hands: p.hands.map((h) => pt(h[0], h[1], h[2])), feet: p.feet.map((h) => pt(h[0], h[1])), grip: p.grip, knees: p.knees, bend: p.bend ?? null, boss: bossAt(f), cue: cue?.at, shot: cue?.shot
  }
})
writeFileSync(out!, JSON.stringify({ rows, contacts: fightContacts() }))
console.log('rows', rows.length)
