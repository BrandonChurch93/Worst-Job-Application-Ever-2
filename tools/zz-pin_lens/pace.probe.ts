// SCRATCH, UNREAD (pin_lens): a measuring probe, no part of the film. HIS PACE IN THE PICTURE, by projection: for every frame of the pinball scene it
// reads what the scene itself hands the picture (the ball its sequence's own cell draws and the lens its sequence's own cell gives), projects the
// ball's middle into a picture of 960 by 540 and writes one row a frame as JSON. Run it as a test (it needs the page's file gathering): copy it to
// tests/zz-pin_lens-pace.test.ts, then PACE_OUT=/some/file.json npx vitest run tests/zz-pin_lens-pace.test.ts, then remove the copy. The lists are
// made from the rows by pace-lists.py beside this file.
import fs from 'node:fs'
import { it } from 'vitest'
import { scene } from '../src/scenes/pinball/index'
import { FRAMES } from '../src/scenes/pinball/clock'
import { project } from '../src/stage/camera'
import { SHOTS, shotAt, take } from '../src/scenes/pinball/kit/lens'
import { NAMES } from '../src/scenes/pinball/kit/lens/take'
import { lateShotAt } from '../src/scenes/pinball/kit/lens/late'
import * as s04 from '../src/scenes/pinball/kit/standin-s04-take'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { atOf } from '../src/scenes/pinball/contract'
import raw from '../src/scenes/pinball/take.json'

const W = 960, H = 540
// the view's name as the lens kit's tables give it (for marking cuts): sequences 1 to 3 from the lens kit's shots, 4 and 5 from the late shots on
// the takes their cells draw with
const viewOf = (n: number): string => {
  const seq = atOf(n).seq
  try {
    if (seq === 's04') {
      const t = { frameOf: s04.frameOf, ballAt: s04.ballAt }
      if (n < s04.frameOf(NAMES.dark)) return shotAt(take, Math.min(n, take.frameOf(NAMES.wire) - 1))?.view ?? '?'
      return lateShotAt(t as never, n)?.view ?? '?'
    }
    if (seq === 's05') return lateShotAt({ frameOf: (name: string) => spanTake.frameOf(name), ballAt: spanTake.ballAt } as never, n)?.view ?? '?'
    return shotAt(take, n)?.view ?? '?'
  } catch { return '?' }
}
it('writes his pace in the picture', () => {
  const rows: unknown[] = []
  const mids: ([number, number, number] | null)[] = []
  for (let n = 0; n <= FRAMES - 1; n++) {
    const r = scene.frameAt(n)
    const b = r.frame.list.find((s) => s.part === 'clear-ball') as { x: number; y: number; w: number; h: number; z0?: number; z1?: number } | undefined
    const row: Record<string, unknown> = { n, seq: atOf(n).seq, view: viewOf(n), eye: r.pose.eye, target: r.pose.target, fov: r.pose.fov }
    if (b) {
      const mid: [number, number, number] = [b.x + b.w / 2 - 960, 540 - (b.y + b.h / 2), ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2]
      const p = project(r.pose, mid, W, H)
      row.x = p.x; row.y = p.y; row.size = (b.w * p.pxPerUnit) / H; row.depth = p.depth
      // his middle in balls (the table's own measure): across, down the table, up
      row.ball = [(b.x + b.w / 2) / b.w, (b.y + b.h / 2) / b.w, ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2 / b.w]
      // HIS MOVE AGAINST THE TABLE as this picture's lens sees it: from where the place he stood on one frame (and two frames) before lies in THIS
      // picture to where he is in it, pixels. A lens that rides with him leaves his place in the picture still while this goes on.
      for (const k of [1, 2]) {
        const was = mids[n - k]
        if (was) { const q = project(r.pose, was, W, H); row['rel' + k] = Math.hypot(p.x - q.x, p.y - q.y) }
      }
      mids.push(mid)
    } else mids.push(null)
    rows.push(row)
  }
  const names = (raw as { names: { name: string; n: number; kind: string }[] }).names.map((x) => ({ name: x.name, n: x.n, kind: x.kind }))
  fs.writeFileSync(process.env.PACE_OUT ?? '/tmp/pace.json', JSON.stringify({ frames: FRAMES, shots: SHOTS.map((s) => s.view), names, rows }))
})
