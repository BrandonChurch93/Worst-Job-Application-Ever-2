// The wreck's kit of the fight scene (the wreck helper's file): the one shape the wreck layer puts on the draw list, and the maker that makes it real.
// The eight wreck cells are thin: each pushes wreckShape(at.n). What breaks and when is in wreck-ledger.ts, the state of a frame in wreck-layer.ts, the body in wreck-body.ts.
import * as THREE from 'three'
import { makeKit, type Kit } from '../../../arena/props'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { GRID, exact } from '../clock'
import { makeWreckBody, type WreckBody } from './wreck-body'
import { BURST_HITS, floorFrameAt, packState, unpackState, wreckStateAt, type WreckState } from './wreck-layer'
import { SETTLED } from './wreck-ledger'

export const PART = 'fight-wreck'

// Seconds of the scene (its acted frame over its rate) and the seconds of a place in the track on the same line: frames come from the clock alone.
const secondsOf = (place: string): number => exact(place) / GRID.fps
export const wreckStateOn = (n: number): WreckState => wreckStateAt(n / GRID.fps, secondsOf)

// The floor's frame on each of the five bursts under the last beam: given to the body once, when it is made.
export const burstsAt = (): number[] => BURST_HITS.map((at) => floorFrameAt(secondsOf(at), secondsOf))
// The seconds of each of those hits after the first, and the line the blast carries the machine along from the first hit to the second (the boss's table of record,
// machine-places-v5: (870,665) on 52.1, (1700,501) on 52.4). Each thrown piece of the floor flies on one of the five hits, by where it leaves the floor (wreck-body.ts).
export const burstsAfter = (): number[] => BURST_HITS.map((at) => secondsOf(at) - secondsOf(BURST_HITS[0]))
export const MACHINE_CARRY = { from: [870, 665], to: [1700, 501] } as const
// At the far end, where the machine stands from 52.4: the pieces of the five old sprays that leave the floor there fly on its breaks of 52.4, 53.1 and 53.2 (the third old
// spray and the fourth together) and as its hull bursts on 54.1, in the old order. (Until the director's polish order 7 the fourth flew on 53.3, as the legs go: that is no
// beat of the five, and it left no stillness before 54.1.)
export const FAR_HITS = ['52.4', '53.1', '53.2', '53.2', '54.1'] as const
export const farAfter = (): number[] => FAR_HITS.map((at) => secondsOf(at) - secondsOf(BURST_HITS[0]))
// THE CAP'S WAY IS KEPT CLEAR, AND PIECES KEEP FALLING. On 54.1 the hull bursts and the cap is thrown from the machine's last place (the boss's table of record, v5:
// (1800,481)) back toward (960,650). Five pieces of the old film's last spray, its tall stones, leave the floor 58 pixels from that place on the same frame and fly across
// the cap's lower left edge through the lens of 54.1 (MEASURED by rays, 5:00 AM MT, December 4, lens row FI-09 of the camera's d2937631). The director, 4:47 AM MT: they
// stay on 54.1, the break keeps its tall burst on the beat, and they leave the floor about 100 pixels behind the machine as the lens sees it, clear of the cap's way; no
// sixth throw on 54.2. And his polish order 8, point 4, 5:16 AM MT: pieces keep falling through 54.3 and 54.4, no frame of those two beats equal to the one before.
// So a far-end piece of the last spray that leaves the floor within CAP_CLEAR pixels of CAP_FROM leaves it on 54.1 from its old place moved by CAP_BEHIND, which takes
// the five from (1743,494) to (1857,399): 100 pixels behind the machine's last place along FI-09's line of sight on the floor (az -125 degrees: 0.574 right, 0.819 up the
// page), beside what is left of pillar 5 and not in it. Each flies one high arc to where the old film lays it, under CAP_FALL (the cap's own arc, 300 high from 54.1 to
// 55.1, falls at 0.185 pixels a frame a frame): one comes down on each of CAP_LANDS, the one that lies nearest the bottom of the page first, the two that lie up the page
// beyond pillar 5 last and so highest over it.
export const CAP_FROM = [1800, 481] as const
export const CAP_CLEAR = 120
export const CAP_BEHIND = [114, -95] as const
export const CAP_FALL = 0.2
export const CAP_LANDS = ['54.3', '54.3+', '54.4', '54.4+', '55.1'] as const
export const capClear = (): { at: typeof CAP_FROM; clear: number; high: { from: typeof CAP_BEHIND; fall: number; lands: number[] } } => ({ at: CAP_FROM, clear: CAP_CLEAR, high: { from: CAP_BEHIND, fall: CAP_FALL, lands: CAP_LANDS.map((at) => secondsOf(at) - secondsOf(BURST_HITS[0])) } })
// KEPT ASIDE, OFF (f4c0423c's way, in case the lens of 54.1 changes): the same pieces fly one beat later, on CAP_HIT, when the cap has gone, on the old film's own way.
// It makes 54.2 a sixth time stones leave the floor. Asked for by name: makeWreckBody(..., { ...lastBeam(), cap: capLater() }).
export const CAP_HIT = '54.2'
export const capLater = (): { at: typeof CAP_FROM; clear: number; after: number } => ({ at: CAP_FROM, clear: CAP_CLEAR, after: secondsOf(CAP_HIT) - secondsOf(BURST_HITS[0]) })
// THE DUSK ON THE BROKEN PIECES. The old film's dusk falls at its power-up, which the floor's clock reaches on 23.3+. The lifted pieces of the top-left slab stand right
// behind him in the power-up's lens and read pale (acting, SEEN on six stills; the director, 5:09 AM MT, December 4: darker in the dusk, they take the dusk from 23.1; they
// do not lie flatter). The floor's frame of DUSK_HIT:
export const DUSK_HIT = '23.1'
export const duskFrom = (): { from: number } => ({ from: floorFrameAt(secondsOf(DUSK_HIT), secondsOf) })
// THE DUST OF EACH OLD BURST RISES WHERE AND WHEN ITS STONES FLY: by its place, on the same hit as a piece leaving the floor there (near the machine's first place on 52.1,
// further along the furrow on 52.4, at the far end on the far hit of its old burst). The floor's frame of each far hit:
export const farAt = (): number[] => FAR_HITS.map((at) => floorFrameAt(secondsOf(at), secondsOf))
// THE DUST THINS FROM 53.3 ON (the director, 6:30 and 6:35 AM MT, December 4: the pale puffs by the cap's way are a grey smear in pass 5; small and low, the cap and he read
// through them). Every puff of dust born on the floor's frame of DUST_THIN_HIT or after it is DUST_SIZE times as wide and DUST_BY times as strong; the smoke is not touched.
export const DUST_THIN_HIT = '53.3'
export const DUST_BY = 0.3
export const DUST_SIZE = 0.5
export const dustThin = (): { from: number; by: number; size: number } => ({ from: floorFrameAt(secondsOf(DUST_THIN_HIT), secondsOf), by: DUST_BY, size: DUST_SIZE })
// THE LENS'S SIGHT ON THE KILL (the director, 6:30 AM MT, December 4, from two critics on pass 5: "a black block in front" on 98.4 to 98.8 and 99.9 to 100.2 s of that
// film; "no part passes between the lens and the cap or the beam on those frames"). Those seconds are the beats 52.3 to 52.4 and 53.2 to 53.3. The camera's two eyes of
// those beats, typed in from its rows FI-07 and FI-08 (its head 7d5ffc45, and its mail of 5:38 AM MT): each rides with the machine, `az` and `el` degrees round and up
// from it, `lift` over the floor, far enough for a frame `tall` page pixels high at `fov` degrees; `shot`, the beats between which that lens holds, cut to cut. The
// machine's places are the boss's (its fifth table, with the run from 52.1 to 52.4 taken as straight in time: a stand-in); he stands at KILL_HIM, the beam from his height
// to KILL_BEAM over the machine's place. If the camera moves an eye, this table is typed again. A piece of the wreck that on one of those frames stands in the lens's way
// (wreck-body.ts, WreckMake.sight) is not drawn while that lens holds. Small stones are left (SIGHT_LEAST): the hits keep their bursts.
export const KILL_EYES = [
  { from: '52.3', until: '52.4', shot: ['52.1', '53.1'], az: -115, el: 38, lift: 110, tall: 420, fov: 45 },
  { from: '53.2', until: '53.3', shot: ['53.2', '53.3'], az: -45, el: 32, lift: 100, tall: 420, fov: 45 },
] as const
export const KILL_STEPS = [['52.4', 1700, 501], ['53.1', 1740, 493], ['53.2', 1770, 487]] as const
export const KILL_HIM = [515, 650, 150] as const
export const KILL_BEAM = 70
export const SIGHT_CLEAR = 20
export const SIGHT_NEAR = 0.05
export const SIGHT_FAR = 0.9
// The middle of the lens's picture, round the machine: this many pixels wider for each pixel of the way from the eye (about 10 degrees). The least piece hidden, middle to corner.
export const SIGHT_CONE = 0.176
export const SIGHT_LEAST = 60
export const killMachine = (n: number): [number, number] => {
  let at: [number, number] | null = null
  for (const s of KILL_STEPS) if (n >= exact(s[0])) at = [s[1], s[2]]
  if (at) return at
  const k = Math.min(1, Math.max(0, (n - exact('52.1')) / (exact('52.4') - exact('52.1'))))
  return [MACHINE_CARRY.from[0] + (MACHINE_CARRY.to[0] - MACHINE_CARRY.from[0]) * k, MACHINE_CARRY.from[1] + (MACHINE_CARRY.to[1] - MACHINE_CARRY.from[1]) * k]
}
export const killEye = (row: (typeof KILL_EYES)[number], machine: readonly [number, number]): [number, number, number] => {
  const far = row.tall / 2 / Math.tan((row.fov * Math.PI) / 360), az = (row.az * Math.PI) / 180, el = (row.el * Math.PI) / 180
  return [machine[0] + far * Math.cos(el) * Math.cos(az), machine[1] - far * Math.cos(el) * Math.sin(az), row.lift + far * Math.sin(el)]
}
export const killSight = (): { clear: number; near: number; far: number; cone: number; least: number; lines: { state: WreckState; eye: [number, number, number]; to: [number, number, number][]; core: number; from: number; until: number }[] } => {
  const first = secondsOf(BURST_HITS[0]), lines: { state: WreckState; eye: [number, number, number]; to: [number, number, number][]; core: number; from: number; until: number }[] = []
  for (const row of KILL_EYES) for (let n = Math.ceil(exact(row.from)); n < exact(row.until); n++) {
    // The machine first (the lens's middle), then the beam, as much of it as that frame holds.
    const machine = killMachine(n), to: [number, number, number][] = [[machine[0], machine[1], 68]]
    for (let k = 1; k <= 10; k++) {
      const u = k / 11, x = KILL_HIM[0] + (machine[0] - KILL_HIM[0]) * u, y = KILL_HIM[1] + (machine[1] - KILL_HIM[1]) * u
      if (Math.hypot(x - machine[0], y - machine[1]) < (row.tall * 8) / 9 + 40) to.push([x, y, KILL_HIM[2] + (KILL_BEAM - KILL_HIM[2]) * u])
    }
    lines.push({ state: wreckStateOn(n), eye: killEye(row, machine), to, core: 1, from: secondsOf(row.shot[0]) - first, until: secondsOf(row.shot[1]) - first })
  }
  return { clear: SIGHT_CLEAR, near: SIGHT_NEAR, far: SIGHT_FAR, cone: SIGHT_CONE, least: SIGHT_LEAST, lines }
}
export const lastBeam = (): { burstsAt: number[]; after: number[]; far: number[]; carry: typeof MACHINE_CARRY; stone: 'side'; cap: ReturnType<typeof capClear>; dust: { far: number[]; thin: ReturnType<typeof dustThin> }; dusk: ReturnType<typeof duskFrom>; sight: ReturnType<typeof killSight> } => ({ burstsAt: burstsAt(), after: burstsAfter(), far: farAfter(), carry: MACHINE_CARRY, stone: 'side', cap: capClear(), dust: { far: farAt(), thin: dustThin() }, dusk: duskFrom(), sight: killSight() })

// The wreck of the acted frame `n` as one shape: an anchor over the whole page, with the state as its numbers. The last number: 1 from the place the wreck is settled.
export function wreckShape(n: number): Shape {
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [n >= exact(SETTLED) ? 1 : 0, ...packState(wreckStateOn(n))] }
}

// FIRST PASS: the floor lies at rest under the wreck until the wreck is settled (no slab heaves in the blocking); from then the old film's own slab table, as the first fixed frame has it.
// The room's own nine matrices take this place when the room's kit is in the scene.
const AT_REST: readonly THREE.Matrix4[] = Array.from({ length: 9 }, () => new THREE.Matrix4())

// THE ROOM, when it is in the scene. Whoever joins the layers hands the wreck a way to read the room as last made (the arena helper's roomMade() fits as it is): from then the wreck
// wears the room's stuff if the room is made before it, and on EVERY frame rides the room's nine slab places as last posed, so that room and wreck move as one, to the last frame.
// Not called: the first pass above. It is a wire, set once when the scene is put together, and holds nothing of a frame.
export interface WreckRoom { kit: Kit; slabs: readonly THREE.Matrix4[] }
let room: () => WreckRoom | null = () => null
export const wreckRoomIs = (read: (() => WreckRoom | null) | null): void => { room = read ?? (() => null) }

const maker: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? PART : ''),
  make(): THREE.Object3D {
    const root = new THREE.Group()
    root.name = PART
    // FIRST PASS: a kit of its own (the old arena's stuff, made new). The room's kit takes its place when the room's kit file is in the scene.
    root.userData.wreck = makeWreckBody(config.seed, room()?.kit ?? makeKit(), root, { sweep: 'left-first', ...lastBeam() })
    return root
  },
  pose(o, s): void {
    const body = o.userData.wreck as WreckBody, v = s.v
    if (!v || v.length < 3) { o.visible = false; return }
    o.visible = true
    body.pose(unpackState(v.slice(1)), { slabs: room()?.slabs ?? (v[0] ? null : AT_REST) })
  },
  drop(o): void { (o.userData.wreck as WreckBody | undefined)?.dispose() }
}

export const parts: Record<string, PartMaker> = { [PART]: maker }
