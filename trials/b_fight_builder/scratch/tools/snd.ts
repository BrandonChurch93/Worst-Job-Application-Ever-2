import { readFileSync, writeFileSync } from 'node:fs'
import { frameAt, SCORE } from '../../fight-wt/src/boss/fight/score'
import { fightEvents } from '../../fight-wt/src/boss/fight/events'
const d = JSON.parse(readFileSync('/home/user/.perplexity/attachments/852e6ca6d32e444a96e0695746a8f62f/FIGHT-SOUNDS.json', 'utf8'))
const ev = fightEvents()
const out: any[] = []; let hit = 0, none = 0
const used = new Set<number>()
for (const r of d.rows) {
  if (!r.sounds || !r.sounds.length) continue
  const f = Math.round(SCORE.base + ((r.bar - 42) * 4 + (r.beat - 1)) * SCORE.beatSeconds * SCORE.fps)
  const near = ev.map((e, i) => ({ e, i })).filter(({ e }) => Math.abs(e.frame - f) <= 3)
  near.forEach(({ i }) => used.add(i))
  if (near.length) hit++; else none++
  out.push({ row: r.row, at: r.at, frame: f, sounds: r.sounds.map((s: any) => s.cue), events: near.map(({ e }) => ({ name: e.name, frame: e.frame })) })
}
const left = ev.filter((_, i) => !used.has(i)).map((e) => ({ name: e.name, frame: e.frame, what: e.what }))
writeFileSync('/tmp/fxB/FIGHT-EVENTS-for-sound.json', JSON.stringify({ what: "fight helper, ec1a14b0: each sound row of FIGHT-SOUNDS.json with the fight's own frame of its bar and beat (8868 = 42.1) and the fight helper's events within 3 frames; 'left' = events of mine that no sound row is near", rows: out, left }, null, 1))
console.log('rows with sound', out.length, 'with an event', hit, 'without', none, 'events', ev.length, 'left', left.length)
console.log(out.filter((o) => !o.events.length).map((o) => o.row + ':' + o.at).join(' '))
console.log(left.map((o) => o.name + '@' + o.frame).join(' '))
