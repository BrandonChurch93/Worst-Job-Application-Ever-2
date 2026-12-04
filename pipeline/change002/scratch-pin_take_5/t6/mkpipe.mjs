// SCRATCH (never committed): makes out/t6/span5-pipe.mjs from my span-5 generator: on the pipe he rides the drawn tube's middle line (T106 a) and
// loses speed by a blow on the outer wall at each of the pipe's turns (T106 b). Reads its plan from the path in SPAN5_PLAN (a scratch copy).
import { readFileSync, writeFileSync } from 'node:fs'
const root = '/home/user/workspace/film'
let s = readFileSync(root + '/pipeline/change002/pinball-take-span5.mjs', 'utf8')
const swap = (a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a.slice(0, 70)); s = s.replace(a, b) }
swap("readFileSync(new URL('../../src/scenes/pinball/take-plan-span5.json', import.meta.url), 'utf8')", "readFileSync(process.env.SPAN5_PLAN, 'utf8')")
const a0 = s.indexOf("  const pipe = L.railOf(Q.pipeRail)")
const a1 = s.indexOf("  // the border of the sequence lies on burstStreet")
if (a0 < 0 || a1 < 0) throw new Error('the pipe block is not found')
const block = `  // THE PIPE (ruling T106): he rides the MIDDLE LINE OF THE DRAWN TUBE, as the page's own code lays it (src/table/real/frame/loader.ts: the rail's
  // places from the riser on, lifted so that the tube lies on the page, the last bend rounded in chords), not the bare rail under the page. Heights
  // here are the floor under him (his middle half a ball higher), as everywhere in the take.
  const bare = L.railOf(Q.pipeRail).points
  const iR = Q.pipeBend
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const mix3 = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k)
  const pR = [bare[iR][0], bare[iR][1], Q.tubeFloor]
  const pB = [bare[iR + 1][0], bare[iR + 1][1], Q.tubeFloor]
  const pO = bare[iR + 2]
  const round = Math.min(Q.tubeBend, d3(pR, pB) * 0.45, d3(pB, pO) * 0.45)
  const c0 = mix3(pB, pR, round / d3(pR, pB))
  const c1 = mix3(pB, pO, round / d3(pB, pO))
  const line = [...bare.slice(0, iR), pR]
  const iBend0 = line.length
  for (let k = 0; k <= Q.tubeChords; k++) { const u = k / Q.tubeChords; line.push([0, 1, 2].map((i) => c0[i] * (1 - u) * (1 - u) + pB[i] * 2 * u * (1 - u) + c1[i] * u * u)) }
  const iBlow2 = iBend0 + Q.tubeChords / 2
  line.push(pO)
  const along = [0]
  for (let i = 1; i < line.length; i++) along.push(along[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const far = along[along.length - 1]
  const bend = along[iR]
  const dir3 = (i) => { const d = d3(line[i + 1], line[i]); return [0, 1, 2].map((k) => (line[i + 1][k] - line[i][k]) / d) }
  const between = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
  // a blow on the outer wall of a turn: the wall stands at half the turn; he keeps what he has along it and gets back the plan's part of what he
  // brings into it
  const keeps = (turn) => Math.hypot(Math.cos(turn / 2), Q.pipeTurnBounce * Math.sin(turn / 2))
  const turn1 = between(dir3(iR - 1), dir3(iR))
  const turn2 = between(dir3(iBend0 - 1), dir3(line.length - 2))
  // at the riser's top the wall he strikes is the riser's lid, level over him: it takes his rise and he keeps what he has along the page
  const level = Math.hypot(line[iR][0] - line[iR - 1][0], line[iR][1] - line[iR - 1][1]) / d3(line[iR], line[iR - 1])
  const keep1 = Q.pipeLid ? Math.hypot(level, Q.pipeTurnBounce * Math.sqrt(1 - level * level)) : keeps(turn1)
  const blowsAt = [[iR, keep1], [iBlow2, keeps(turn2)]]
  // his ride down the line from \`from\` to \`to\` (balls along its plan): each straight piece a leg of its own, his speed falling by the rise and growing
  // by the fall, and falling at each turn's blow
  const rideLine = (v0, t0, from, to) => {
    const out = []
    const hits = []
    let t = t0
    let v = v0
    for (let i = 1; i < line.length; i++) {
      const hit = blowsAt.find((b) => b[0] === i - 1)
      if (hit && along[i - 1] > from - 1e-9 && along[i - 1] < to - 1e-9) { hits.push({ t, v0: v, v1: v * hit[1], p: line[i - 1] }); v *= hit[1] }
      const a = Math.max(along[i - 1], from)
      const b = Math.min(along[i], to)
      if (b <= a + 1e-9) continue
      const d = along[i] - along[i - 1]
      const k = d3(line[i], line[i - 1]) / d
      const acc = (Q.winPull * (line[i - 1][2] - line[i][2])) / (d * k)
      const need = (b - a) * k
      const disc = v * v + 2 * acc * need
      if (disc <= 0) throw new Error('He does not reach the end of the pipe')
      const u = Math.abs(acc) < 1e-9 ? need / v : (-v + Math.sqrt(disc)) / acc
      const e = [(line[i][0] - line[i - 1][0]) / d, (line[i][1] - line[i - 1][1]) / d]
      const p = [line[i - 1][0] + e[0] * (a - along[i - 1]), line[i - 1][1] + e[1] * (a - along[i - 1])]
      out.push({ t, k: 'free', st: 'pipe', p, v: [(e[0] * v) / k, (e[1] * v) / k], acc: [(e[0] * acc) / k, (e[1] * acc) / k], z: line[i - 1][2], zy: [[line[i - 1][1], line[i - 1][2]], [line[i][1], line[i][2]]] })
      t += u
      v = Math.sqrt(disc)
    }
    return { legs: out, T: t - t0, v1: v, hits }
  }
  // found above the riser, going down the page as he went into the drain, so far above it that the pipe takes the plan's frames more than it would
  // from the riser's top itself (ruling T80 d)
  const lastFlat = far - along[along.length - 2]
  if (Q.pipeEndBefore < 0 || Q.pipeEndBefore >= lastFlat) throw new Error('The take\\'s end does not lie on the pipe\\'s last stretch')
  const endAt = far - Q.pipeEndBefore
  const whole = (from) => rideLine(down.v1, tPipe, from, endAt).T
  const more = (from) => whole(from) - whole(bend) - Q.pipeMore / fps
  if (more(0) < 0) throw new Error('The pipe above its bend is shorter than the plan\\'s frames more')
  const cap = Q.pipeAbove !== undefined ? bend - Q.pipeAbove : root1(more, 0, bend - 1e-6)
  const last = line[line.length - 1]
  const prev = line[line.length - 2]
  const pEnd = [0, 1, 2].map((i) => last[i] + ((prev[i] - last[i]) * Q.pipeEndBefore) / lastFlat)
  const ride9 = rideLine(down.v1, tPipe, cap, endAt)
  const tBend = ride9.hits.length ? ride9.hits[0].t : tPipe
  for (const leg of ride9.legs) legs.push(leg)
  name('pipeIn', tPipe, 'blow', Q.pipeRail)
  ride9.hits.forEach((h, i) => name('pipeTurn' + (i + 1), h.t, 'blow', Q.pipeRail))
  const tOut = tPipe + ride9.T
  causes.push({ name: 'pipeClimb', t0: tPipe, t1: tOut })
  notes.push(['span 5, the pipe: turns of degrees', f3(turn1 * 180 / Math.PI), f3(turn2 * 180 / Math.PI), 'he keeps at each', f3(keep1), f3(keeps(turn2)), 'blows', ride9.hits.map((h) => 'frame ' + frame(h.t) + ' t ' + f3(h.t * fps) + ' balls a second ' + f3(h.v0) + ' to ' + f3(h.v1)).join('; '), 'speed at the end', f3(ride9.v1), 'a frame', f3(ride9.v1 / fps), 'out at frames', f3(tOut * fps), 'the end', pEnd.map(f3)])

`
s = s.slice(0, a0) + block + s.slice(a1)
swap("'found balls above the pipe\\'s bend', f3(bend - cap), 'takes the bend on', frame(tBend), 'frames after pipeIn', f3((tBend - tPipe) * fps), 'frames in the pipe', f3(ride9.T * fps)", "'found balls above the riser\\'s top', f3(bend - cap), 'takes it on', frame(tBend), 'frames after pipeIn', f3((tBend - tPipe) * fps), 'frames in the pipe', f3(ride9.T * fps)")
writeFileSync(root + '/out/t6/span5-pipe.mjs', s)
console.log('written out/t6/span5-pipe.mjs')
