// The picture of the two boxes on the walk, the words "Click to submit" and the Submit button, is not changed by where the arrow rests in a new fight.
// (The Builder, 3:26 AM MT, December 2: "what your rule pushes must not come to lie in the picture of the two boxes on the walk. How you keep it out is yours, with a test of
// your own." And 3:42 AM MT: "The ground round the words is laid as he saw it on cb4be3a6, not swept cleaner.")
import { describe, expect, it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { HOLES, cracksOf, rubbleOf, slamCracks, slamRubble, trench, trenchRubble, trenchGlass } from '../src/arena/wounds/plan'
import { BOXES, arrowHalts, inBoxes, joinRests, restsAsJoin, withRests, type Halt } from '../src/arena/wounds/arrow'

const rows = (r: number[][]): Halt[] => r.map(([x, y, gap, from, to]) => ({ x: x!, y: y!, gap: gap!, from: from!, to: to! }))
// The arrow's rests on join cb4be3a6 (MEASURED there by arrowHalts(), 3:55 AM MT, December 2): x, y in page px, the clear gap, first and last film frame.
const JOIN = rows([[446,  688,  60,  7819,  7872],  [1393.2810973936898,  564.6740192043897,  60,  7963,  7984],  [1867.7500000000002,  737.234375,  60,  8032,  8088],  [257.9232349798635,  522.4510561354483,  60,  8192,  8238],  [256,  384,  60,  8250,  8694],  [287.80631001371745,  388.4563786008231,  60,  8702,  8849],  [517.625,  560,  60,  8917,  8938],  [1481.2536443148688,  390.1865889212828,  80,  9150,  9161],  [1322.3518518518517,  455.2083333333333,  80,  9315,  9338],  [1270.2222222222222,  410,  80,  9434,  9454],  [1196,  367,  80,  9470,  9484],  [1174.5,  374,  80,  9513,  9536],  [1226.0703125,  374,  60,  9567,  9597],  [571.0657894736842,  740.4144736842105,  60,  9640,  9666],  [1340,  240,  60,  9667,  10436],  [567.3157894736842,  741.7894736842105,  60,  9667,  10370],  [880,  372,  34,  9667,  10370],  [920,  372,  34,  9667,  10370],  [960,  372,  34,  9667,  10370],  [1000,  372,  34,  9667,  10370],  [1040,  372,  34,  9667,  10370]])
// And on the fight helper's new round two (origin 7b4c3150 with the wiring helper's slam tree, MEASURED the same way): he rests three times by the west foot hole (773,460).
const NEW = rows([[446,  688,  60,  7819,  7877],  [1393.2810973936898,  564.6740192043897,  60,  7963,  7986],  [1867.7500000000002,  737.234375,  60,  8032,  8088],  [260.6949072213365,  618.7922223333429,  60,  8181,  8242],  [195,  495,  60,  8250,  8690],  [292.4,  389.1,  60,  8706,  8849],  [310,  481,  60,  8868,  8916],  [317.5,  481,  60,  8925,  8981],  [624.340003753922,  590.3157894736842,  60,  9049,  9062],  [594.2347405960272,  594.421052631579,  80,  9062,  9078],  [538.0714389852748,  502.05598483743984,  60,  9206,  9290],  [683.79296875,  504,  60,  9333,  9351],  [702.1807580174927,  485.94460641399417,  60,  9359,  9370],  [626.5,  430,  80,  9439,  9481],  [643,  441,  80,  9482,  9497],  [671,  418,  80,  9525,  9543],  [718.1182182177099,  416,  80,  9554,  9568],  [738.7061919478608,  417.0869565217391,  60,  9572,  9592],  [450.7136140111819,  439.216,  60,  9675,  9688],  [445.86383623340413,  439,  60,  9689,  9701],  [436.7444946696181,  439,  60,  9702,  9793],  [211.1709108861819,  447,  60,  9836,  9848],  [609.0634890111819,  448.984375,  60,  9902,  9916],  [654.3529842735726,  451.27113702623905,  60,  9921,  9970],  [684.2162667889597,  455.1736111111111,  60,  9970,  10032],  [711.6201816209507,  462.5,  60,  10036,  10061],  [1234.5,  360,  60,  10154,  10282],  [1285.6851851851852,  356.14814814814815,  60,  10289,  10407],  [1266.5,  356,  60,  10411,  10436],  [567.3157894736842,  741.7894736842105,  60,  9667,  10370],  [880,  372,  34,  9667,  10370],  [920,  372,  34,  9667,  10370],  [960,  372,  34,  9667,  10370],  [1000,  372,  34,  9667,  10370],  [1040,  372,  34,  9667,  10370]])

const px = (x: number): number => x + PAGE.w / 2, py = (y: number): number => PAGE.h / 2 - y
interface Laid { cracks: { x: number; y: number; w: number; born: number; hot: number }[]; lumps: { x: number; y: number; size: number; born: number }[] }
// Every crack point and every thrown piece's resting place of the plan, page px, under a list of rests.
function laid(list: readonly Halt[]): Laid {
  return withRests(list, () => {
    const out: Laid = { cracks: [], lumps: [] }
    const crack = (k: { pts: { x: number; y: number; w: number }[]; born: number; hot: number }): void => { for (const p of k.pts) out.cracks.push({ x: px(p.x), y: py(p.y), w: p.w, born: k.born, hot: k.hot }) }
    const lump = (l: { x: number; y: number; size: number; born: number }): void => { out.lumps.push({ x: px(l.x), y: py(l.y), size: l.size, born: l.born }) }
    HOLES.forEach((o, n) => { cracksOf(o).forEach(crack); rubbleOf(o, n).forEach(lump); if (o.kind === 'slam') slamRubble(n).forEach(lump) })
    slamCracks().forEach(crack)
    const line = trench()
    trenchRubble(line).forEach(lump)
    trenchGlass(line).forEach(lump)
    return out
  })
}
const inPicture = (l: Laid): string[] => [
  ...l.cracks.filter((p) => inBoxes(p.x, p.y, p.w / 2, BOXES.sure)).map((p) => `crack ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.w.toFixed(2)}`),
  ...l.lumps.filter((p) => inBoxes(p.x, p.y, p.size / 2, BOXES.sure)).map((p) => `piece ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.size.toFixed(1)}`),
].sort()

describe('the picture of the two boxes on the walk', () => {
  it('knows the join by its five rests east of the words, and the new fight as another', () => {
    expect(withRests(JOIN, restsAsJoin)).toBe(true)
    expect(withRests(NEW, restsAsJoin)).toBe(false)
    expect(joinRests().length).toBe(5)
    // every one of the five lies within 300 px of the words' box and none inside it
    for (const j of joinRests()) { expect(j.x - BOXES.words[2]).toBeGreaterThan(j.gap); expect(j.x - BOXES.words[2]).toBeLessThan(300) }
  })
  it('lays every crack point and every thrown piece in that picture as on join cb4be3a6, whatever the new rests are: none more, none fewer, none moved', () => {
    const was = inPicture(laid(JOIN)), now = inPicture(laid(NEW))
    console.log(`BOXES in the picture (within ${BOXES.sure} page px of either box): join ${was.filter((t) => t.startsWith('crack')).length} crack points, ${was.filter((t) => t.startsWith('piece')).length} pieces; new rests ${now.filter((t) => t.startsWith('crack')).length} crack points, ${now.filter((t) => t.startsWith('piece')).length} pieces`)
    // the ground there is broken, as he saw it: not swept
    expect(was.filter((t) => t.startsWith('crack')).length).toBeGreaterThan(20)
    console.log('BOXES only on the join: ' + was.filter((t) => !now.includes(t)).join('; ') + ' | only new: ' + now.filter((t) => !was.includes(t)).join('; '))
    expect(now).toEqual(was)
  })
  it('and under the film this tree has: the same picture again', () => {
    expect(inPicture(laid(arrowHalts()))).toEqual(inPicture(laid(JOIN)))
  })
  it('still lets nothing lie where he rests in the new fight: no crack point and no piece inside a clear gap', () => {
    const l = laid(NEW)
    const bad: string[] = []
    for (const p of l.cracks) for (const a of NEW) if (a.to >= p.born && Math.hypot(p.x - a.x, p.y - a.y) < a.gap + p.w / 2 - 0.5) bad.push(`crack (${p.x.toFixed(0)},${p.y.toFixed(0)}) in the gap of (${a.x},${a.y})`)
    for (const p of l.lumps) for (const a of NEW) if (a.to >= p.born && Math.hypot(p.x - a.x, p.y - a.y) < a.gap - 0.5) bad.push(`piece (${p.x.toFixed(0)},${p.y.toFixed(0)}) in the gap of (${a.x},${a.y})`)
    expect(bad).toEqual([])
  })
  it('and away from the boxes the cracks still bend round his new rests: the west hole\'s cracks are moved, not left', () => {
    const far = (l: Laid): string[] => l.cracks.filter((p) => !inBoxes(p.x, p.y, 200)).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    expect(far(laid(NEW))).not.toEqual(far(laid(JOIN)))
  })
})
