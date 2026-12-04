// Scratch probe (never wired): the share of red and the lit side the steel ball's own body takes, frame by frame.
import { draw } from '../s04/table'
import { steelLitSide, steelRedShare } from '../kit/table-parts'
for (const n of process.argv.slice(2).map(Number)) {
  const list: any[] = []
  draw({ n } as never, list as never)
  for (const b of list.filter((x) => String(x.id).startsWith('ball.steel.'))) console.log(n, b.id, 'red', steelRedShare(b.x + b.w / 2, b.y + b.h / 2).toFixed(3), 'side', steelLitSide(b.x + b.w / 2, b.y + b.h / 2).toArray().map((v) => v.toFixed(2)).join(','))
}
