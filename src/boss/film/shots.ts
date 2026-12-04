import { BLOCKS, hides, mixRig, rigShot, spotsAt, type Rig, type Shot } from '../finish/camera'
import { CAMERA } from '../tune'
import { CUE, SAID, SCENE } from './cues'
import { arrowAt, fightAt, bossIn, fightBlows, fightIn } from './path'

type V3 = [number, number, number]
export type Subject = 'arrow' | 'boss' | 'mid' | 'arena'
// `drop` sets the picture down by that share of its height (UNDER_BAR when it is not given). `az` is where the eye stands from the subject in degrees (-90 south, the bottom of the page); with `rel` it is counted from the line of the two fighters, so that 0 is behind the subject and 180 is before it. `ease`: the row moves as the given stretch of one smooth move that starts and ends at rest, 0 its start and 1 its end, so that two rows in a line make one move. `over`: the move runs only inside that share of the row and rests before and after it. `tall` is the height seen at the subject, plus `span` times the distance between the two.
export interface Lens { on: Subject; lift?: number; az: number; rel?: boolean; free?: boolean; el: number; tall: number; span?: number; fov: number; drop?: number; open?: number; roll?: number; at?: readonly [number, number]; out?: readonly string[]; ease?: readonly [number, number]; over?: readonly [number, number]; then?: Lens; pull?: readonly [number, number] }
// A row with no lens is the page seen straight down. `todo` names what the row waits for.
export interface Row { name: string; from: number; until: number; a: Lens | null; b?: Lens; todo?: string }

const RAD = Math.PI / 180
const WIDE: Lens = { on: 'arena', az: -90, el: 35, tall: 1150, fov: 40 }
const STANDS = CUE.TURN + 24
const PAN: Lens = { on: 'arrow', at: [462, 420], lift: 60, az: -112.3, el: 2, tall: 320, fov: 46, drop: 0 }
const LOW: Lens = { on: 'arrow', at: [514, 442], lift: 62, az: -124, el: 4, tall: 430, fov: 56, drop: 0 }
const TWO: Lens = { on: 'arrow', at: [488, 502], lift: 80, az: -138, el: 10, tall: 520, fov: 65, drop: 0.08 }
const POW: Lens = { on: 'arrow', at: [417, 405], lift: 70, az: -104.8, el: 2, tall: 300, fov: 46, drop: 0 }
const PUSH: Lens = { on: 'arrow', at: [560, 485], lift: 10, az: -146, el: 12, tall: 600, fov: 66, drop: 0 }
const MED: Lens = { on: 'arrow', lift: 40, az: -90, el: 32, tall: 260, fov: 46, drop: 0.08 }
const TIGHT: Lens = { on: 'arrow', lift: 10, az: -80, el: 30, tall: 116, fov: 38, drop: 0.06, roll: 4 }
const BEATEN: Lens = { on: 'arrow', lift: 12, az: -80, el: 12, tall: 124, fov: 38, drop: 0.06 }
const SLAMMED = CUE.SLAM + 12
const FACE: Lens = { on: 'arrow', at: [1040, 566], az: -85, el: 10, tall: 330, fov: 40, drop: 0 }
const TWO_SHOT: Lens = { on: 'arrow', at: [1100, 330], lift: 60, az: -36, el: 6, tall: 420, fov: 60, drop: 0 }
const row = (name: string, from: number, until: number, a: Lens | null, b?: Lens, todo?: string): Row => ({ name, from, until, a, ...(b ? { b } : {}), ...(todo ? { todo } : {}) })

export const SHOTS_ON = true
export const NORTH_TRY = true
// How far the picture is set down, as a share of its height, so that nothing that matters stands under the health bar.
export const UNDER_BAR = 0.08
export const ROWS: readonly Row[] = [
  row('crack', CUE.ARRIVAL + 1, 7700, { on: 'boss', az: -90, el: 62, tall: 760, fov: 40 }, { on: 'boss', az: -90, el: 52, tall: 560, fov: 40 }),
  row('unfold', 7700, 7760, { on: 'boss', lift: 60, az: -62, el: 40, tall: 660, fov: 40 }, { on: 'boss', lift: 80, az: -80, el: 36, tall: 600, fov: 40 }),
  row('bar-drops', 7760, CUE.FORMED, WIDE, { ...WIDE, tall: 1040 }),
  row('eye', CUE.ROUND1, SAID.giveUp, { on: 'boss', lift: 70, az: -112, el: 38, tall: 460, fov: 35 }, { on: 'boss', lift: 70, az: -104, el: 38, tall: 400, fov: 35 }),
  row('behind-arrow', SAID.giveUp, CUE.STRAFE, { on: 'arrow', lift: 60, az: 4, rel: true, el: 3, tall: 190, fov: 48, drop: 0 }, { on: 'arrow', lift: 60, az: 4, rel: true, el: 3, tall: 170, fov: 48, drop: 0 }),
  row('strafe', CUE.STRAFE, 8010, { on: 'mid', lift: 50, az: 160, rel: true, el: 35, tall: 320, span: 0.6, fov: 45, drop: 0.12 }),
  row('strafe-pane', 8010, 8046, { on: 'arrow', lift: 30, az: 36, rel: true, el: 35, tall: 460, fov: 55, drop: 0.22 }, undefined, 'the right pane and pillar.7 break here: the boss helper'),
  row('helm', 8046, 8076, { on: 'boss', lift: 150, az: 180, rel: true, el: 16, tall: 470, fov: 38, drop: 0.2 }, { on: 'boss', lift: 150, az: 172, rel: true, el: 18, tall: 440, fov: 38, drop: 0.2 }, 'the helm opens for the cannon: the boss helper'),
  row('warning', 8076, CUE.SWEEP, { on: 'boss', lift: 60, az: -100, el: 13, tall: 540, fov: 52 }),
  row('sweep', CUE.SWEEP, CUE.HIT1, { on: 'boss', lift: 60, az: -100, el: 13, tall: 540, fov: 52 }, undefined, 'three pillars cut by the sweep: the boss helper'),
  row('hit1', CUE.HIT1, CUE.SLAM - 8, { on: 'arrow', at: [350, 535], lift: 40, az: -178, el: 6, tall: 246, fov: 46, drop: 0.1, open: 0.08, out: ['pillar.0', 'pillar.3'] }, undefined, 'the arrow thrown through the left pane: the acting helper'),
  row('slam-rear', CUE.SLAM - 8, SLAMMED - 5, { on: 'boss', lift: 80, az: -168, el: -10, tall: 330, fov: 50, drop: 0.04 }),
  row('slam-button', SLAMMED - 5, SLAMMED + 1, { on: 'boss', lift: 130, az: 180, rel: true, el: 30, tall: 400, fov: 36, drop: 0.08 }, undefined, 'the button on the hull is seen: the boss helper'),
  row('slam-ring', SLAMMED + 1, SLAMMED + 23, { on: 'arrow', at: [175, 501], lift: 38, az: 160, free: true, el: 2, tall: 110, fov: 46, drop: 0, open: 0.12 }, { on: 'arrow', at: [175, 501], lift: 38, az: 160, free: true, el: 2, tall: 107, fov: 46, drop: 0, open: 0.12 }),
  row('hit2', SLAMMED + 23, CUE.CRAWL, { on: 'arrow', lift: 10, az: -60, el: 55, tall: 260, fov: 38, drop: 0 }, { on: 'arrow', lift: 10, az: -60, el: 55, tall: 230, fov: 38, drop: 0 }),
  row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 270, fov: 55, drop: 0.05 }),
  row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 170, fov: 45, drop: 0.05 }, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 150, fov: 45, drop: 0.05 }),
  row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT),
  row('turn', CUE.TURN, STANDS, TIGHT, MED),
  row('rise', STANDS, 8733, MED, POW),
  row('power', 8733, 8748, POW, PAN),
  row('power-near', 8748, 8830, PAN, LOW),
  row('power-wide', 8830, 8852, LOW, TWO),
  row('facing', 8852, CUE.ROUND2, TWO, PUSH),
  row('split', CUE.ROUND2, CUE.ROUND2 + 24, { on: 'arrow', at: [560, 520], lift: 80, az: -110, el: 8, tall: 520, fov: 56, drop: 0 }),
  row('shield', CUE.ROUND2 + 24, 8912, { on: 'arrow', at: [700, 560], lift: 120, az: -90, el: 6, tall: 380, fov: 46, drop: 0 }),
  row('spear', 8912, 8950, { on: 'arrow', at: [680, 560], lift: 150, az: -90, el: 5, tall: 420, fov: 46, drop: 0 }, undefined, 'the spear: the boss helper'),
  row('back', 8950, 8990, { on: 'arrow', at: [800, 586], lift: 195, az: -90, el: 20, tall: 330, fov: 40, drop: 0 }, { on: 'arrow', at: [800, 586], lift: 195, az: -90, el: 20, tall: 290, fov: 40, drop: 0 }),
  row('marks', 8990, 9008, { on: 'mid', lift: 30, az: -62, el: 40, tall: 420, span: 0.5, fov: 40 }, undefined, 'the rocket marks: the boss helper'),
  row('heels', 9008, NORTH_TRY ? 9028 : 9036, { on: 'arrow', at: [545, 425], lift: 40, az: -125, el: 38, tall: 350, fov: 40, drop: 0 }),
  NORTH_TRY ? row('rocket-north', 9028, 9052, { on: 'arrow', lift: 10, az: 65, free: true, el: 3, tall: 440, fov: 84, drop: 0 }) : row('rocket', 9036, 9052, { on: 'arrow', at: [820, 400], lift: 80, az: -75, el: 20, tall: 680, fov: 46, drop: 0 }, { on: 'arrow', at: [950, 350], lift: 80, az: -75, el: 20, tall: 550, fov: 46, drop: 0 }),
  row('rocket-near', 9052, 9072, { on: 'arrow', at: [1180, 240], lift: 60, az: -80, el: 10, tall: 320, fov: 46, drop: 0 }),
  row('hit3', 9072, CUE.STAGE2, { on: 'arrow', lift: 10, az: -60, el: 36, tall: 300, fov: 40, drop: 0.1 }, { on: 'arrow', lift: 10, az: -60, el: 36, tall: 240, fov: 40, drop: 0.1 }, 'the fifth pillar breaks: the boss helper'),
  row('roar', CUE.STAGE2, 9146, { on: 'boss', lift: 120, az: 139, free: true, el: 28, tall: 460, fov: 38, drop: 0.16 }, { on: 'boss', lift: 120, az: 134, free: true, el: 26, tall: 420, fov: 38, drop: 0.16 }, 'the boss changes and roars: the boss helper'),
  row('change', 9146, 9158, { on: 'arrow', lift: 20, az: -70, el: 6, tall: 300, fov: 46, drop: 0 }, undefined, 'a low lens wants the sky'),
  row('flurry', 9158, 9194, { ...FACE, lift: 190, tall: 330 }, { ...FACE, lift: 190, tall: 290 }),
  row('uppercut', 9194, 9212, { ...FACE, lift: 200, el: 2, tall: 440 }),
  row('heel', 9212, 9226, { ...FACE, at: [1025, 556], lift: 350, tall: 300 }, { ...FACE, at: [1025, 556], lift: 190, tall: 300 }),
  row('hooks', 9226, 9241, { ...FACE, lift: 165, tall: 330 }),
  row('dropkick', 9241, 9254, { ...FACE, at: [1090, 566], lift: 270, el: 4, tall: 430 }),
  row('lands', 9254, 9266, { on: 'mid', lift: 60, az: -80, el: 12, tall: 420, span: 0.2, fov: 46, drop: 0 }, undefined, 'the gallop: the boss helper'),
  row('slide', 9266, 9284, { on: 'arrow', at: [1150, 532], lift: 70, az: -90, el: 8, tall: 300, fov: 40, drop: 0 }),
  row('crown', 9284, 9306, { on: 'arrow', at: [990, 544], lift: 260, az: -90, el: 6, tall: 340, fov: 40, drop: 0 }),
  row('landed', 9306, CUE.BEAMS3, { on: 'arrow', lift: 20, az: -112, el: 12, tall: 300, fov: 46, drop: 0 }),
  row('beams', CUE.BEAMS3, 9352, { on: 'arrow', at: [1180, 510], lift: 60, az: -100, el: 14, tall: 440, fov: 46, drop: 0 }, undefined, 'three beams: the boss helper'),
  row('beams-run', 9352, 9381, { on: 'arrow', lift: 20, az: -75, el: 30, tall: 420, fov: 46, drop: 0 }),
  row('beams-west', 9381, 9393, { on: 'arrow', at: [300, 620], lift: 150, az: -100, el: 14, tall: 350, fov: 46, drop: 0 }, { on: 'arrow', at: [300, 620], lift: 270, az: -100, el: 14, tall: 350, fov: 46, drop: 0 }),
  row('brow', 9393, 9422, { on: 'arrow', at: [640, 515], lift: 200, az: -95, el: 8, tall: 320, fov: 55, drop: 0 }),
  row('leap', 9422, CUE.VOLLEY, { on: 'mid', lift: 110, az: -90, el: 4, tall: 640, fov: 56, drop: 0 }),
  row('volley', CUE.VOLLEY, 9455, { ...TWO_SHOT, at: [1140, 340], el: 16, tall: 490 }, undefined, 'the volley: the boss helper'),
  row('blasts', 9455, 9518, TWO_SHOT),
  row('rapid', 9518, 9546, TWO_SHOT, { ...TWO_SHOT, tall: 430 }),
  row('both', 9546, CUE.FALL, { ...TWO_SHOT, lift: 130 }),
  row('fall', CUE.FALL, 9596, { on: 'mid', lift: 70, az: -55, el: 18, tall: 420, span: 0.2, fov: 46, drop: 0 }),
  row('leap-west', 9596, CUE.DOWN + 12, { on: 'arrow', lift: 30, az: 104, free: true, el: 8, tall: 400, fov: 70, drop: 0 }, { on: 'arrow', lift: 30, az: 78, free: true, el: 8, tall: 400, fov: 70, drop: 0 }),
  row('leap-south', CUE.DOWN + 12, CUE.ARMS, { on: 'arrow', at: [620, 600], lift: 100, az: -78, el: 12, tall: 520, fov: 60, drop: 0 })
]

interface Score { CUES: readonly { at: string; shot: string; hit?: true }[]; frameAt: (at: string) => number; fightFrames: () => number; fightClock: (file: number) => number; scoreStamp: () => number }
const SCORED: Score | null = Object.values(import.meta.glob<Score>('../fight/score.ts', { eager: true }))[0] ?? null
const LEAD = 6
const lens = (on: Subject, az: number, el: number, tall: number, fov: number, more: Partial<Lens> = {}): Lens => ({ on, az, el, tall, fov, drop: 0, ...more })
const closer = (l: Lens, by: number, more: Partial<Lens> = {}): [Lens, Lens] => [l, { ...l, tall: l.tall * by, ...more }]
const WHOLE: Lens = lens('mid', -90, 20, 420, 46, { span: 0.6 })
export const FIGHT_LENS: Readonly<Record<string, readonly [Lens] | readonly [Lens, Lens]>> = {
  A1: [lens('arrow', -105, 24, 300, 50)],
  A2: [lens('arrow', -125, 12, 480, 46)],
  A3: [lens('mid', -135, 10, 70, 46, { span: 0.8, at: [710, 569], lift: 60, ease: [0.2, 1], drop: 0.07 }), lens('arrow', -94, -8, 310, 46, { lift: 30, pull: [0.1, 0.4], open: 0.5 })],
  A4: [lens('arrow', -105, 6, 380, 46)],
  A5: [lens('mid', -115, 30, 340, 40)],
  A6: [lens('arrow', -80, 12, 400, 50, { at: [770, 505], lift: 90 })],
  A7: [lens('arrow', -138, 4, 205, 40, { lift: 8 })],
  B1: [lens('mid', -90, 3, 520, 46)],
  B2: [lens('arrow', -120, 18, 300, 40)],
  B3: [lens('arrow', -90, 12, 320, 40, { at: [652, 489], lift: 42.1 })],
  B4: [lens('arrow', -105, 4, 220, 40, { at: [600.5, 449], lift: 75 }), lens('arrow', -105, 4, 220, 40)],
  B5: [lens('arrow', -95, 32, 260, 40)],
  B6: [lens('arrow', -115, -8, 320, 55)],
  B7: [lens('mid', -90, 14, 620, 46)],
  B8: [lens('arrow', -112, 9, 220, 60, { lift: -8 })],
  B9: closer(lens('boss', -55, 20, 420, 40, { lift: 120 }), 0.85),
  C1: [lens('mid', -90, 68, 760, 35)],
  C2: [lens('arrow', -138, 4, 320, 60)],
  C3: [lens('arrow', -60, 12, 520, 46)],
  C4: [lens('arrow', -100, -15, 380, 50, { at: [693, 456], lift: 130 })],
  C5: [lens('boss', -150, 14, 640, 46, { lift: 60 })],
  C6: [lens('arrow', -115, 6, 340, 46)],
  C7: [lens('arrow', -42, 8, 420, 50)],
  C8: [lens('arrow', -75, 10, 195, 40, { ease: [0.3, 0.9] }), lens('arrow', -75, 2, 195, 40)],
  D1: closer(lens('boss', -100, -10, 440, 38, { lift: 150 }), 1, { lift: 190 }),
  D2: [lens('arrow', -70, 30, 300, 46)],
  D3: closer(lens('arrow', -42, 4, 110, 46), 3),
  D4: [lens('boss', -110, 28, 400, 55, { lift: 100 })],
  D5: [lens('arrow', -60, 10, 240, 46)],
  D6: [lens('mid', -90, 10, 520, 46)],
  D7: [lens('mid', -45, 35, 420, 46)],
  D8: [lens('arrow', -42, -4, 200, 60)],
  D9: [lens('mid', -110, 8, 260, 46)],
  E1: [lens('boss', -105, -14, 420, 55, { lift: 130 })],
  E2: closer(lens('arrow', -110, 20, 520, 46), 0.85),
  E3: [lens('arrow', -60, 2, 260, 60)],
  E4: [lens('boss', -90, 70, 520, 40)],
  E5: [lens('arrow', -90, 4, 720, 46, { lift: 320 })],
  E6: [lens('arrow', -55, -18, 460, 60, { lift: 100 })],
  E7: [lens('arrow', -42, 20, 420, 55)],
  F1: [lens('boss', -40, -8, 520, 60, { lift: 150 })],
  F2: [lens('arrow', -90, 3, 420, 46)],
  F3: [lens('arrow', -110, 35, 360, 46)],
  F4: [lens('arrow', -50, -10, 300, 55, { lift: 40 })],
  F5: [lens('arrow', -75, 10, 350, 40)],
  F6: [lens('arrow', -108, 10, 300, 40, { lift: 65 })],
  F7: [lens('boss', -45, -15, 540, 60, { lift: 190 })],
  F8: [lens('boss', -66, 12, 620, 50, { lift: 100 })],
  G1: [lens('arrow', -138, 24, 340, 50)],
  G2: [lens('arrow', -100, 6, 240, 46)],
  G3: closer(lens('arrow', -165, 14, 260, 50, { lift: 40 }), 0.85),
  G4: [lens('mid', -90, 24, 700, 40)],
  G5: [lens('boss', -130, 16, 340, 40, { lift: 100 })],
  G6: [lens('arrow', -75, 6, 380, 46)],
  G7: [lens('arrow', -138, -6, 220, 50)],
  G8: [lens('mid', -100, 45, 700, 40, { over: [2 / 106, 16 / 106] }), lens('mid', -104, 42, 820, 40, { at: [625, 495], lift: 32, then: lens('mid', -162.9, -4, 399, 25, { at: [493, 589], lift: 163, open: 0.1, over: [15.74 / 106, 15.76 / 106], out: ['pillar.0', 'pillar.3'] }) })],
  H1: [lens('arrow', -72, 1, 190, 46, { lift: -9 })],
  H2: [lens('arrow', -140, 10, 420, 50)],
  H4: [lens('arrow', -75, 4, 560, 50, { at: [430, 600], lift: 110 })],
  H3: closer(lens('mid', -55, 8, 440, 46, { span: 0.3, lift: 60 }), 0.85)
}
const FIGHT_CUTS: Score['CUES'] = [{ at: '70.3a', shot: 'H4' }]
// A shot named here opens on that beat and not on its first cue: the row before it holds until then.
const OPENS: Record<string, string> = { H1: '70.2' }
function heldAt(l: Lens, own: number): Lens | null {
  const p = fightIn(own)
  const q = bossIn(own)
  if (l.at) return { ...l, ease: l.ease ?? [0, 1] }
  if (!p || !q) return null
  const at: readonly [number, number] = l.on === 'arrow' ? [p[0], p[1]] : l.on === 'boss' ? q : l.on === 'mid' ? [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] : [960, 570]
  const high = l.on === 'arrow' ? p[2] : l.on === 'mid' ? p[2] / 2 : 0
  return { ...l, at, lift: (l.lift ?? 0) + high, ease: l.ease ?? [0, 1] }
}
let laid: { stamp: number; rows: Row[] } | null = null
export function fightRows(): readonly Row[] {
  if (!SCORED) return []
  const stamp = SCORED.scoreStamp()
  if (laid?.stamp === stamp) return laid.rows
  const score = SCORED
  const first = [...score.CUES, ...FIGHT_CUTS].sort((x, y) => score.frameAt(x.at) - score.frameAt(y.at)).filter((c, i, all) => c.shot !== all[i - 1]?.shot)
  const base = SCORED.frameAt(first[0]!.at)
  const from = first.map((c) => Math.max(base, SCORED.frameAt(OPENS[c.shot] ?? c.at) - (c.hit ? LEAD : 0)))
  const blows = [...SCORED.CUES.filter((c) => c.hit).map((c) => SCORED.frameAt(c.at)), ...fightBlows()]
  const rows = first.map((c, i) => {
    const [a, b] = FIGHT_LENS[c.shot] ?? [WHOLE]
    const until = from[i + 1] ?? base + SCORED.fightFrames()
    const blow = blows.filter((f) => f >= from[i]! && f < until).sort((x, y) => x - y)[0]
    const held = blow === undefined ? null : heldAt(a, blow)
    return held ? row(`fight-${c.shot}`, from[i]!, until, held, b ?? a) : row(`fight-${c.shot}`, from[i]!, until, a, b)
  })
  laid = { stamp, rows }
  return rows
}
export const fightLong = (): boolean => !!SCORED && SCORED.fightClock(CUE.ARMS - 1) !== CUE.ARMS - 1
const ownOf = (frame: number): number | null => (frame >= CUE.ROUND2 && frame < CUE.ARMS && fightLong() ? SCORED!.fightClock(frame) : null)
export function fightRowIn(own: number): Row | null {
  const rows = fightRows()
  return !rows.length || own < rows[0]!.from ? null : rows.find((r) => own < r.until) ?? rows[rows.length - 1]!
}

const bearing = (from: V3, to: V3): number => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD
// The eye stays on the south half of the arena, so that the two fighters keep their sides of the picture.
export const south = (az: number): number => {
  const a = ((((az + 180) % 360) + 360) % 360) - 180
  return a > 0 ? -a : a
}

export function rigOf(l: Lens, arrow: V3, boss: V3): Rig {
  const p: V3 = l.at ? [l.at[0] - 960, 540 - l.at[1], 0] : l.on === 'arrow' ? arrow : l.on === 'boss' ? boss : l.on === 'mid' ? [(arrow[0] + boss[0]) / 2, (arrow[1] + boss[1]) / 2, 0] : [0, -30, 0]
  const gap = Math.hypot(arrow[0] - boss[0], arrow[1] - boss[1])
  const line = l.on === 'boss' ? bearing(arrow, boss) : bearing(boss, arrow)
  const high = l.at ? 0 : l.on === 'arrow' ? arrow[2] : l.on === 'mid' ? arrow[2] / 2 : 0
  const at: V3 = [p[0], p[1], high + (l.lift ?? 0)]
  const az = l.rel ? line + l.az : l.az
  return { at, az: l.free ? az : south(az), el: l.el, tall: l.tall + (l.span ?? 0) * gap, fov: l.fov, sharp: at, ...(l.open === undefined ? {} : { open: l.open }) }
}

// The horizon leant by `roll` degrees: the lens turned about its own line of sight.
function leant(s: Shot, roll: number): Shot {
  const { eye, target, up } = s.pose
  if (!roll || !up) return s
  const f = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]
  const n = Math.hypot(f[0]!, f[1]!, f[2]!)
  const side = [(f[1]! * up[2] - f[2]! * up[1]) / n, (f[2]! * up[0] - f[0]! * up[2]) / n, (f[0]! * up[1] - f[1]! * up[0]) / n]
  const [c, d] = [Math.cos(roll * RAD), Math.sin(roll * RAD)]
  return { ...s, pose: { ...s.pose, up: [up[0] * c + side[0]! * d, up[1] * c + side[1]! * d, up[2] * c + side[2]! * d] } }
}

// In round two the subject 'arrow' is the fighting figure and not the pointer: its middle in the room's units, with its height above the floor.
const inRoom = (p: [number, number, number] | null): V3 | null => (p ? [p[0] - 960, 540 - p[1], p[2]] : null)
const fighter = (at: number): V3 | null => inRoom(fightAt(at))

const smooth = (x: number): number => x * x * (3 - 2 * x)
const eased = (e: readonly [number, number] | undefined, t: number): number => (e ? (smooth(e[0] + (e[1] - e[0]) * t) - smooth(e[0])) / (smooth(e[1]) - smooth(e[0])) : t)

const pulled = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

export function sceneRow(frame: number): Row | null {
  if (!SHOTS_ON) return null
  const own = ownOf(frame)
  return own === null ? ROWS.find((r) => frame >= r.from && frame < r.until) ?? null : fightRowIn(Math.floor(own + 1e-6))
}

function shotIn(r: Row, a0: Lens, t: number, arrow: V3, boss: V3): Shot {
  const a = rigOf(a0, arrow, boss)
  const drop = a0.drop ?? UNDER_BAR
  if (!r.b) return leant(rigShot(a, [0, a.tall * drop]), a0.roll ?? 0)
  const whole = Math.min(1, Math.max(0, (t - r.from) / (r.until - r.from)))
  const x = a0.over ? Math.min(1, Math.max(0, (whole - a0.over[0]) / (a0.over[1] - a0.over[0]))) : whole
  const k = eased(a0.ease, x)
  let m = mixRig(a, rigOf(r.b, arrow, boss), k)
  let op = (a0.open ?? 1) + ((r.b.open ?? 1) - (a0.open ?? 1)) * k
  for (let th = r.b.then; th; th = th.then) if (th.over) { const k2 = smooth(Math.min(1, Math.max(0, (whole - th.over[0]) / (th.over[1] - th.over[0])))); m = mixRig(m, rigOf(th, arrow, boss), k2); op += ((th.open ?? 1) - op) * k2 }
  const open = { open: op }
  const sharp = r.b.pull && a.sharp ? pulled(a.sharp, arrow, smooth(Math.min(1, Math.max(0, (x - r.b.pull[0]) / (r.b.pull[1] - r.b.pull[0]))))) : a.sharp
  return leant(rigShot({ ...m, sharp, ...open }, [0, m.tall * drop]), (a0.roll ?? 0) + ((r.b.roll ?? 0) - (a0.roll ?? 0)) * k)
}

// `frame`: the film frame being drawn, whole, so that every step of one shutter is in the same row. `at`: the step's own place in the film, by which the lens moves inside the row.
export function sceneShot(frame: number, at: number, pointer: V3, boss: V3): Shot | null {
  const r = sceneRow(frame)
  if (!r || !r.a) return null
  return shotIn(r, r.a, ownOf(at) ?? at, fighter(at) ?? pointer, boss)
}

export function fightShotIn(own: number, boss: V3): Shot | null {
  const r = fightRowIn(Math.floor(own))
  const p = inRoom(fightIn(own))
  return r?.a && p ? shotIn(r, r.a, own, p, boss) : null
}

const BOSS_BODY: readonly [number, number] = [70, 130]
const FLAT: readonly [number, number] = [22, 40]
export function sceneFades(frame: number, at: number, pointer: V3, boss: V3): Record<string, number> | null {
  const r = sceneRow(frame)
  if (!r || !r.a) return null
  const arrow = fighter(at) ?? pointer
  const long = ownOf(at)
  const own = long ?? at
  const n = Math.round(CAMERA.fade.over * SCENE.fps)
  const spots = [...spotsAt(arrow, frame < STANDS ? FLAT : [CAMERA.fade.body[0], CAMERA.fade.body[1]]), ...spotsAt(boss, BOSS_BODY)]
  let out: Record<string, number> | null = null
  const cuts: number[] = []
  if (r.b) for (let th = r.b.then; th; th = th.then) if (th.over && (th.over[1] - th.over[0]) * (r.until - r.from) < 1) cuts.push(r.from + ((th.over[0] + th.over[1]) / 2) * (r.until - r.from))
  for (let i = -n; i <= n; i++) {
    const t = Math.min(r.until - 1e-6, Math.max(r.from, own + i))
    if (cuts.some((c) => t < c !== own < c)) continue
    const s = shotIn(r, r.a, t, (long === null ? fighter(t) : inRoom(fightIn(t))) ?? arrow, boss)
    const w = 1 - Math.abs(t - own) / (n + 1)
    const k = w * w * (3 - 2 * w)
    for (const b of BLOCKS) {
      if (k <= (out?.[b.id] ?? 0) || !hides(s.pose, b, s.low, spots)) continue
      out ??= {}
      out[b.id] = k
    }
  }
  for (const id of r.a.out ?? []) (out ??= {})[id] = 1
  if (r.b) { const whole = Math.min(1, Math.max(0, (own - r.from) / (r.until - r.from))); for (let th = r.b.then; th; th = th.then) if (th.over && th.out) { const k2 = smooth(Math.min(1, Math.max(0, (whole - th.over[0]) / (th.over[1] - th.over[0])))); if (k2 > 0) for (const id of th.out) if (k2 > (out?.[id] ?? 0)) (out ??= {})[id] = k2 } }
  return out
}

// For the sky: the film's lens at a whole frame, in the room's units (x = page x - 960, y = 540 - page y, z up; `fov` is the picture's height in degrees). The arrow is where the path has it; the boss is at its home unless its place is given.
export interface FilmLens { row: string; eye: V3; target: V3; up: V3; fov: number }
const HOME: V3 = [0, -110, 0]
export function filmLens(frame: number, boss: V3 = HOME): FilmLens | null {
  const f = Math.floor(frame)
  const r = sceneRow(f)
  const a = arrowAt(f)
  if (!r || !a) return null
  const s = sceneShot(f, frame, [a.x - 960, 540 - a.y, a.z ?? 0], boss)
  if (!s) return null
  return { row: r.name, eye: [...s.pose.eye] as V3, target: [...s.pose.target] as V3, up: [...(s.pose.up ?? [0, 0, 1])] as V3, fov: s.pose.fov }
}

// How high the horizon lies in the picture, 0 at its bottom and 1 at its top, or null when it is out of the frame.
export function horizonIn(l: FilmLens): number | null {
  const d = [l.target[0] - l.eye[0], l.target[1] - l.eye[1], l.target[2] - l.eye[2]]
  const n = Math.hypot(d[0]!, d[1]!, d[2]!)
  const f = [d[0]! / n, d[1]! / n, d[2]! / n]
  const side = [f[1]! * l.up[2] - f[2]! * l.up[1], f[2]! * l.up[0] - f[0]! * l.up[2], f[0]! * l.up[1] - f[1]! * l.up[0]]
  const m = Math.hypot(side[0]!, side[1]!, side[2]!)
  const flat = Math.hypot(f[0]!, f[1]!)
  if (m < 1e-9 || flat < 1e-9) return null
  const upZ = (side[0]! * f[1]! - side[1]! * f[0]!) / m
  const y = (-f[2]! * upZ) / (flat * flat) / Math.tan((l.fov * Math.PI) / 360)
  return Math.abs(y) <= 1 ? (1 + y) / 2 : null
}

// The row that is on at each of the four cues of the sky.
export const SKY_ROWS = { SLAM: 'slam-rear', STAGE2: 'change', BEAMS3: 'beams', FALL: 'fall' } as const
