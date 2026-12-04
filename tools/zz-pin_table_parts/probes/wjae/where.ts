// Scratch probe (never wired): where each steel ball stands on the draft page (960 by 540) on the frames given, by sequence 4's lens.
import { draw } from '../s04/table'
import { lens } from '../s04/lens'
import { project } from '../../../stage/camera'
import { zone } from '../../../table/real/zone'
for (const n of process.argv.slice(2).map(Number)) {
  const list: any[] = []
  draw({ n } as never, list as never)
  const pose = lens({ n } as never)!
  for (const b of list.filter((x) => String(x.id).startsWith('ball.steel.'))) {
    const q = project(pose, [b.x + b.w / 2 - 960, 540 - (b.y + b.h / 2), b.z0 + b.h / 2], 960, 540)
    console.log(JSON.stringify({ n, id: b.id, x: Math.round(q.x), y: Math.round(q.y), z0: b.z0, h: b.h }))
  }
}
