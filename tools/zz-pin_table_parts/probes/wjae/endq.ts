// Scratch probe (never wired): the changed things of the door's joined order on the scene's last frame and from the hand-back, on the lay in take.json.
import { at } from '../clock'
import { partsAt } from '../kit/table-parts'
for (const d of [-1, 0, 1]) {
  const p = partsAt(at('out') + d) as unknown as Record<string, unknown>
  console.log(d, JSON.stringify({ down: p.down, beach: p.beach, wear: p.wear, wings: p.wings, hq: p.hq }).slice(0, 400))
}
