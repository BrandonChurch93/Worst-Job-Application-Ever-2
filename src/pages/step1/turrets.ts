import { config } from '../../config'
import type { DrawList, Emit } from '../../stage/types'
import { keyboardData, legendKey, seats } from './keyboard'
import { SOLO } from './solo'

const heights = config.scale.heights

export const TURRET = {
  riseSeconds: 0.5, period: 0.9, firstShot: 0.6, stagger: 0.45, windup: 0.35, boltSpeed: 1500, aimLag: 0.16, hitRadius: 42, scorchSeconds: 2.4, body: 92, barrel: 84, scorch: 24, bolt: 60, hatchShare: 0.3, scorchFade: 0.4,
  muzzleHeight: heights.turret - 18
}

// The longest, in seconds, one shot is held back for held keys on the live site.
export const STAY = 0.7


// How far, in px, the barrel stands back along its line: it creeps back `creep` over the whole wind-up and is cocked `cock` further over its last `cockSeconds`; on the step of the shot it is thrown back to `kick` and rings down, dying over `tau` at `hz` swings a second, still after `ring` seconds, and it is read at whole frames of `frames` a second so the frame of the shot always holds the whole kick. The head gives `head` of it.
export const RECOIL = { creep: 2, cock: 8, cockSeconds: 0.084, kick: 22, tau: 0.04, hz: 9, ring: 0.15, frames: 60, head: 0.22 }
export interface Tune { period: number; firstShot: number; stagger: number; windup: number; boltSpeed: number; creep: number; draw: number; kick: number; size: number }
export const BOLT: Tune = { period: TURRET.period, firstShot: TURRET.firstShot, stagger: TURRET.stagger, windup: TURRET.windup, boltSpeed: TURRET.boltSpeed, creep: RECOIL.creep, draw: 0, kick: RECOIL.kick, size: 1 }
export const BLAST: Tune = { period: 3, firstShot: 0.8, stagger: 1.5, windup: 0.7, boltSpeed: 520, creep: 12, draw: 0.3, kick: 34, size: 1.6 }
// The film's one-field step 1 has a heavier gun: on the frame of the shot the barrel is thrown `first` of its kick, it is all the way back one frame later, and it is run out again over `out` frames.
// Its own `kick` is the px the barrel goes back along its length. The blast is drawn from the muzzle, not from inside the barrel: its tip is drawn `lead` px further along its flight from its first frame to its last, so its shown speed is the blast's own. `short` is the px its flight is shorter by: with `short` equal to `lead` it lands on the place it was aimed at and lands that much sooner; with 0 it lands when it did, `lead` px further along its line, and its burn is put `strike` px beyond that, where its fat front is seen to strike.
// After the shot the barrel stays on the shot's line for `hold` seconds (it goes straight back and comes straight home) and only then turns to the arrow again, over `turn` seconds.
export const HEAVY = { first: 0.6, out: 10, kick: 44, lead: 58, strike: 18, short: 58, hold: 0.2, turn: 0.3 }
export const recoilOf = (charge: number, since: number, tune: Tune = BOLT, heavy = false): number => {
  if (charge > 0) return tune.creep * (tune.draw > 0 ? ease(charge / tune.draw) : charge) + RECOIL.cock * ease((charge - 1 + RECOIL.cockSeconds / tune.windup) / (RECOIL.cockSeconds / tune.windup))
  if (heavy) {
    const f = Math.floor(since * RECOIL.frames + 1e-6)
    return since < 0 || f > HEAVY.out ? 0 : f === 0 ? HEAVY.kick * HEAVY.first : HEAVY.kick * (1 - ease((f - 1) / HEAVY.out))
  }
  const t = Math.floor(since * RECOIL.frames + 1e-6) / RECOIL.frames
  if (since < 0 || t >= RECOIL.ring) return 0
  return tune.kick * Math.exp(-t / RECOIL.tau) * Math.cos(t * RECOIL.hz * Math.PI * 2) * (1 - ease((t - RECOIL.ring * 0.6) / (RECOIL.ring * 0.4)))
}

const ease = (t: number): number => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}

export interface Place { x: number; y: number }
export interface Bolt { id: number; from: number; x0: number; y0: number; tx: number; ty: number; age: number; flight: number; z: number; shot?: number }
// `hit` is set on the written blast that strikes the arrow: the px from the burn to the middle of its burst, which stands at the side of him the blast came from so that he is seen whole beside it
export interface Scorch { id: number; x: number; y: number; z: number; left: number; stays?: boolean; hit?: [number, number, number, number]; drop?: boolean; dry?: boolean; wait?: number; way?: [number, number]; again?: boolean }
// A written shot of the film's one-field step 1: the seconds of the unit at which it is fired and at which it bursts, its gun, the place it bursts on, the seconds its gun's red light leaves the arrow for that place before it, and whether it is the one that strikes the arrow.
export interface Shot { fire: number; lands: number; from: 0 | 1; x: number; y: number; lock: number; hit?: boolean }
// (`ax`, `ay`: where the barrel points. It leads him, and swings to the place of its shot as it aims and back when it has fired; the light is only where the shot will burst.)
export interface Sight { x: number; y: number; on: number; off: number; beam: number; ax: number; ay: number; from?: number; gaps?: number[] }
// The red line of a gun lies on no key's letter or word (the critic, December 2, 7:59, 8:47 and 9:45 AM MT), and it is whole from the muzzle to its mark: it clears the letters by its path, not by being cut.
// A letter is taken as a box at its cap's middle, `half` px to a side and `tall` px up and down (a word: `char` px a letter to a side), grown by `by` px.
// The mark lies beside its key's letter at the cap's middle; it is set up or down by the first of `lanes` px with which the line crosses the fewest such boxes. Under a box it does cross, the line has a gap as long as its way through that box, `gaps` of them at most: where it would need more, it starts `past` px beyond the last letter that is one too many.
// (for the line the box is the letter as it is drawn, MEASURED on the film's frames: a letter reaches `line.up` px above its cap's middle and `line.down` px below it, a word `line.wordUp` and `line.wordDown`, each grown by `by`; the caps stand up from the deck, so a letter is drawn `line.lean` of its distance from the frame's middle `line.mid` further out to the side)
export const LETTERS = { half: 12, tall: 13, char: 5.6, by: 3, wide: 8, lanes: [0, -6, 6, -11, 11], gaps: 2, past: 3, muzzle: 104, stub: 0, seen: 0.02, word: { near: 44, cost: 1.5, lanes: [14, 16], to: 4, east: 4 }, line: { up: 8, down: 14, wordUp: 6, wordDown: 13, lean: 0.014, mid: 960 } }
export const letterHalf = (k: { name: string; w: number }): number => {
  const word = (keyboardData.keys as Record<string, string>)[k.name] ?? ''
  return word.length > 1 ? word.length * LETTERS.char : LETTERS.half
}
// (a shot written to a place and not to a key has its mark beside the letter of the key that place lies on)
export function markOf(gun: number, shot: Place): Place {
  const k = seats.find((q) => Math.abs(shot.x - q.cx) < q.w / 2 && Math.abs(shot.y - q.cy) < q.h / 2)
  return { x: (k ? k.cx : shot.x) + (gun ? SOLO.sight.beside : -SOLO.sight.beside), y: k ? k.cy : shot.y }
}
// (the stretches of the line from `p` toward `to`, in px from `p`, that lie in a letter's box grown by `by`, up to `end`)
function lettersOn(p: Place, to: Place, end: number, by: number): [number, number, number, number][] {
  const far = Math.hypot(to.x - p.x, to.y - p.y)
  const ux = (to.x - p.x) / far, uy = (to.y - p.y) / far
  const B = LETTERS.line
  const cuts: [number, number, number, number][] = []
  for (const k of seats) {
    if (!legendKey(k.name)) continue
    const word = letterHalf(k) > LETTERS.half
    const hw = letterHalf(k) + by
    const x = k.cx + (k.cx - B.mid) * B.lean
    const up = (word ? B.wordUp : B.up) + by, down = (word ? B.wordDown : B.down) + by
    // (the line against the box, by slabs)
    let t0 = LETTERS.muzzle, t1 = end
    for (const [lo, hi, u] of [[x - hw - p.x, x + hw - p.x, ux], [k.cy - up - p.y, k.cy + down - p.y, uy]] as const) {
      if (Math.abs(u) < 1e-9) { if (lo > 0 || hi < 0) { t0 = Infinity; break } continue }
      const a = lo / u, b = hi / u
      t0 = Math.max(t0, Math.min(a, b))
      t1 = Math.min(t1, Math.max(a, b))
    }
    // (its third number: where the line has passed the box's far side, for a line that is to start beyond a word and not under it)
    // (its fourth: where the line has passed the far edge of that key's cap, as the cap is drawn)
    const lean = (k.cx - B.mid) * B.lean
    if (t0 < t1) cuts.push([t0, t1, Math.abs(ux) < 1e-9 ? t1 : Math.max((x - hw - p.x) / ux, (x + hw - p.x) / ux), Math.abs(ux) < 1e-9 ? t1 : Math.max((k.x + lean - p.x) / ux, (k.x + k.w + lean - p.x) / ux)])
  }
  return cuts.sort((a, b) => a[0] - b[0])
}
export function laneOf(p: Place, to: Place): { x: number; y: number; from: number; gaps: number[] } {
  const G = SOLO.sight
  let best: { x: number; y: number; from: number; gaps: number[]; n: number; word: boolean } | null = null
  // (a word that lies at the muzzle, the left gun's Caps Lock: the line is seen to leave the muzzle and may pass under that word with one gap wider than a letter; a lane that leaves under the word's foot is taken where one does, the mark set `word.lanes` px down for it. Builder, December 2, 10:33 AM MT)
  const lanes = [...LETTERS.lanes]
  let met = false
  for (let i = 0; i < lanes.length; i++) {
    const dy = lanes[i]!
    const at = { x: to.x, y: to.y + dy }
    const end = Math.hypot(at.x - p.x, at.y - p.y) - G.dot / 2
    const cuts = lettersOn(p, at, end, LETTERS.by)
    const word = cuts.length > 0 && cuts[0]![0] < LETTERS.muzzle + LETTERS.word.near
    met = met || word
    if (met && i === LETTERS.lanes.length - 1) lanes.push(...LETTERS.word.lanes)
    // (of two lanes that cross as few letters, the one that passes fewer of them closely is taken)
    const n = cuts.length + (word ? LETTERS.word.cost : 0) + lettersOn(p, at, end, LETTERS.wide).length / 100
    if (best && n >= best.n) continue
    const over = Math.max(0, cuts.length - LETTERS.gaps)
    let from = over > 0 ? cuts[over - 1]![1] + LETTERS.past : LETTERS.muzzle
    const kept = cuts.slice(over)
    // (a word that lies at the muzzle, the left gun's Caps Lock: the line starts beyond it; the `stub` px or fewer of line between the muzzle and that word would read as a stray dash)
    if (kept.length && kept[0]![0] < from + LETTERS.stub) from = kept.shift()![2]
    // (a line that is cut by the word at the muzzle: its stub runs `word.to` px nearer the first letter, and its one gap runs to that cap's far edge and `word.east` px on, so that the line does not begin again on the cap, along the letters' tops; the critic, December 2, 11:17 AM MT)
    const gaps = kept.map((c) => [c[0], c[1]] as [number, number])
    if (word && over === 0) {
      gaps[0] = [cuts[0]![0] + LETTERS.word.to, Math.max(cuts[0]![1], cuts[0]![3] + LETTERS.word.east)]
      while (gaps.length > 1 && gaps[1]![0] <= gaps[0]![1] + LETTERS.past) gaps[0]![1] = Math.max(gaps[0]![1], gaps.splice(1, 1)[0]![1])
    }
    best = { x: at.x, y: at.y, from, gaps: gaps.flat(), n, word }
  }
  return best!
}
// One more gap `a` to `b` in a line that starts `from` px out and has `gaps`: gaps that touch are one; a gap that would be one too many, or that lies at the line's start, moves the start beyond it.
export function gapFor(from: number, gaps: number[], a: number, b: number): { from: number; gaps: number[] } {
  const all: [number, number][] = [[a, b]]
  for (let n = 0; n + 1 < gaps.length; n += 2) all.push([gaps[n]!, gaps[n + 1]!])
  all.sort((x, y) => x[0] - y[0])
  const joined: [number, number][] = []
  for (const g of all) {
    const last = joined[joined.length - 1]
    if (last && g[0] <= last[1] + LETTERS.past) last[1] = Math.max(last[1], g[1])
    else joined.push([g[0], g[1]])
  }
  while (joined.length && (joined.length > LETTERS.gaps || joined[0]![0] < from + LETTERS.stub)) from = Math.max(from, joined.shift()![1])
  return { from, gaps: joined.flat() }
}
// A burn of a written shot stays: it cools to this many seconds of its life and is held there, dark.
const STAYS = 0.5
// A written blast that bursts within this many px of where an earlier one burst has struck the same key again: its burn says so (the fourth number of its shape), and the key's cap is drawn with a corner broken off.
const AGAIN = 47
export interface Hit { x: number; y: number; dx: number; dy: number }

// The entrance of the film's one-field step 1 (change note 012 item 6), read from how far up a turret is: the lamp round the hatch blinks, the doors part, the turret climbs and locks, the barrel is run out, and the head sweeps and finds the arrow.
const ENTRANCE = SOLO.turret.warn + SOLO.turret.doors + SOLO.turret.lift + SOLO.turret.barrel + SOLO.turret.find + SOLO.turret.late
export const entranceSeconds = ENTRANCE
export interface Entrance { lamp: number; open: number; rise: number; out: number; find: number; lock: number }
// `i` is the turret: the left one (0) leads, the right one (1) is `late` behind it.
export const entranceOf = (up: number, i = 0): Entrance => {
  const T = SOLO.turret
  const t = up * ENTRANCE - (i === 1 ? T.late : 0)
  const doors = T.warn
  const lift = doors + T.doors
  const barrel = lift + T.lift
  const find = barrel + T.barrel
  const share = (from: number, long: number): number => Math.min(1, Math.max(0, (t - from) / long))
  // A warning lamp: slow pulses, each as long lit as dark, the first before the doors move; it is dark again before the turret has locked
  const phase = t < 0 ? 1 : (t / T.pulse) % 1
  const blink = t >= T.pulse * T.pulses ? 0 : Math.min(1, phase / 0.1) * (1 - Math.min(1, Math.max(0, (phase - 0.5) / 0.1)))
  const climb = share(lift, T.lift)
  const turn = share(find, T.find)
  return {
    lamp: up >= 1 || t < 0 || t >= barrel ? 0 : blink,
    open: ease(share(doors, T.doors)),
    // A heavy climb: slow off the mark, and stopped dead on its lock.
    rise: climb < 1 ? climb * climb * (1.9 - 0.9 * climb) : 1,
    out: 1 - (1 - share(barrel, T.barrel)) ** 3,
    // The left head swings straight to its mark; the right one swings past it and comes back
    find: i === 0 ? ease(turn) : turn < 0.6 ? (1 + T.past) * ease(turn / 0.6) : 1 + T.past * (1 - ease((turn - 0.6) / 0.4)),
    lock: t - barrel
  }
}

// The lock at the top of the climb: the px it is thrown, how fast that dies, and for how long it rings.
const LOCK = { px: 2.6, tau: 0.035, seconds: 0.14 }

export interface TurretsState {
  solo?: boolean
  // One field, film: the blast that will strike him inside the next step. Its burst is shown from that step on, so that the film frame of the hit holds it on every sample of its shutter and not on half of them
  early?: Scorch | null
  dead?: [number, number]
  held?: [(Place & { t: number }) | null, (Place & { t: number }) | null]
  wanted: boolean
  overheated: boolean
  up: number
  clock: number
  aim: Place
  angle: [number, number]
  lock: [Place | null, Place | null]
  next: [number, number]
  bolts: Bolt[]
  scorches: Scorch[]
  nextId: number
  hits: number
  heat: number
  late: [number, number]
  now?: number
  sight?: [Sight, Sight]
}

const fresh = (at: [Place, Place], tune: Tune): TurretsState => ({
  wanted: false, overheated: false, up: 0, clock: 0, aim: { x: (at[0].x + at[1].x) / 2, y: at[0].y }, angle: [0, Math.PI], lock: [null, null],
  next: [tune.firstShot, tune.firstShot + tune.stagger], bolts: [], scorches: [], nextId: 0, hits: 0, heat: 0, late: [0, 0]
})

export class Turrets {
  s: TurretsState
  plan: Shot[] | null = null

  constructor(readonly at: [Place, Place], readonly base: number, readonly maxHits: number, readonly surface: (x: number, y: number) => number, readonly tune: Tune = BOLT) {
    this.s = fresh(at, tune)
  }

  reset(): void {
    this.s = fresh(this.at, this.tune)
  }

  raise(emit: Emit): void {
    if (this.s.wanted) return
    this.s.wanted = true
    this.s.clock = 0
    this.s.next = [this.tune.firstShot, this.tune.firstShot + this.tune.stagger]
    for (const p of this.at) emit('turret-rise', p.x, p.y, false)
  }

  retract(): void {
    this.s.wanted = false
    this.s.lock = [null, null]
  }

  // The film's one-field step 1: the long entrance, and turrets that can be blown up.
  solo(): void {
    this.s.solo = true
    this.s.dead = [-1, -1]
    this.s.held = [null, null]
  }

  // The film's one-field step 1 fires by a written list: every shot has its frame, its gun and its place.
  script(shots: Shot[]): void {
    this.plan = shots.slice().sort((a, b) => a.fire - b.fire)
  }

  // The seconds a blast of gun `i` flies to a place at the speed of the config, in whole frames of the film
  flightTo(i: number, x: number, y: number): number {
    const p = this.at[i]!
    return Math.round(((Math.hypot(x - p.x, y - p.y) - TURRET.barrel) / this.tune.boltSpeed) * 60) / 60
  }

  // Where the red light of a gun lies at `now`: on the arrow, or on its way to the place of its next shot, on it, or on its way back. `on` is its strength (it dips twice before the shot), `off` how far it is from the arrow, 0 to 1.
  sightOf(i: number, now: number, aim: Place): Sight {
    const G = SOLO.sight
    let off = 0
    let on = 1
    let beam = 0
    let swing = 0
    let to: Place = aim
    let from: number = LETTERS.muzzle
    let gaps: number[] = []
    for (const shot of this.plan ?? []) {
      if (shot.from !== i || now < shot.fire - shot.lock || now >= shot.fire + G.hold + G.back) continue
      off = now < shot.fire ? ease((now - (shot.fire - shot.lock)) / G.slide) : now < shot.fire + G.out ? 1 : 0
      swing = now < shot.fire ? off : now < shot.fire + G.hold ? 1 : 1 - ease((now - shot.fire - G.hold) / G.back)
      // When its gun has fired the light goes out over two frames where it lay, and comes on again on the arrow
      const gone = now < shot.fire ? 1 : now < shot.fire + G.out ? 1 - (now - shot.fire) / G.out : Math.min(1, Math.max(0, (now - (shot.fire + G.hold + G.back - G.in)) / G.in))
      // The mark lies beside the letter of its key, on the gun's own side of it, never on the letter; the blast that strikes him has no mark but him
      const lane = shot.hit ? null : laneOf(this.at[i]!, markOf(i, shot))
      to = lane ? { x: lane.x, y: lane.y } : aim
      from = lane ? lane.from : LETTERS.muzzle
      gaps = lane ? lane.gaps : []
      const blink = Math.min(G.blinks * G.pulse, shot.lock - G.slide)
      const u = (shot.fire - now) / blink
      // The two blinks before the shot: the line from the gun to its mark shows in each and is gone between them, and the mark flares with it
      if (u > 0 && u < 1) beam = 0.5 - 0.5 * Math.cos(u * G.blinks * Math.PI * 2)
      on = (1 + G.flare * beam) * gone
      // (the mark leaves with its line: no frame holds one without the other; Builder, December 2, 10:33 AM MT. The light on him before the hit has no line and is as it was.)
      if (!shot.hit) on = beam > LETTERS.seen ? (1 + G.flare * beam) * Math.min(1, beam * 1.5) : 0
      // A line that would lie over him is not drawn (the critic's bound: no red on his white, none nearer than 12 px to his rim): the mark blinks alone
      if (!shot.hit) {
        const p = this.at[i]!
        const mx = aim.x + G.body[0], my = aim.y + G.body[1]
        const lx = to.x - p.x, ly = to.y - p.y
        const k = Math.min(1, Math.max(0, ((mx - p.x) * lx + (my - p.y) * ly) / (lx * lx + ly * ly)))
        const off = Math.hypot(mx - p.x - lx * k, my - p.y - ly * k)
        if (off < G.keep) {
          // (the critic, December 2, 10:07 AM MT: the line keeps its start at the muzzle and has a gap where he lies)
          const mid = k * Math.hypot(lx, ly), half = Math.sqrt(G.keep * G.keep - off * off)
          const cut = gapFor(from, gaps, mid - half, mid + half)
          from = cut.from
          gaps = cut.gaps
        }
        // and a mark that he comes over is out
        if (Math.hypot(mx - to.x, my - to.y) < G.keep) { on = 0; beam = 0 }
      }
      break
    }
    // On him the two lights lie apart and not level (the left one higher), so that they are not a pair
    // While he is thrown the guns have lost him: a light that is on him is out from the hit until he lies (it is not left lying on a letter where he was), and comes on again on him as he lies
    const seen = Math.min(1, Math.max(0, 1 - (now - G.lost[0] / 60) / G.out, (now - G.lost[1] / 60) / G.in))
    // No light rides with him (Builder, December 2, 5:52 AM MT): a gun's light is out until it aims, comes on where its blast will burst, blinks twice, and is out again when it has fired
    void seen
    return { x: to.x, y: to.y, on: on * off, off, beam, ax: aim.x + (to.x - aim.x) * swing, ay: aim.y + (to.y - aim.y) * swing, from, gaps }
  }

  // A turret is blown up where it stands: it fires no more, and its blasts in the air go out.
  blow(i: 0 | 1, emit: Emit): void {
    const dead = this.s.dead
    if (!dead || dead[i]! >= 0) return
    dead[i] = 0
    this.s.lock[i] = null
    this.s.bolts = this.s.bolts.filter((b) => b.from !== i)
    emit('turret-blow', this.at[i]!.x, this.at[i]!.y, false)
  }

  // The slab comes down on the blasts that are in the air over its place: they go out under it.
  crush(box: { x: number; y: number; w: number; h: number }, pad: number): void {
    this.s.bolts = this.s.bolts.filter((b) => {
      const u = Math.min(1, b.age / b.flight)
      const x = b.x0 + (b.tx - b.x0) * u
      const y = b.y0 + (b.ty - b.y0) * u
      return x < box.x - pad || x > box.x + box.w + pad || y < box.y - pad || y > box.y + box.h + pad
    })
  }

  alive(i: number): boolean {
    return !this.s.dead || this.s.dead[i]! < 0
  }

  // The live site calls this for every step a key is held down: a wind-up that would run over the held key starts when the key is up, each shot held back by STAY at most.
  wait(dt: number): void {
    const s = this.s
    if (!this.firing) return
    for (let i = 0; i < 2; i++) {
      const add = s.clock + dt * 2 + this.tune.windup - s.next[i]!
      if (add <= 0 || s.late[i]! + add > STAY) continue
      s.next[i] = s.next[i]! + add
      s.late[i] = s.late[i]! + add
      s.lock[i] = null
    }
  }

  get firing(): boolean {
    return this.s.wanted && !this.s.overheated && this.s.up >= 1
  }

  threats(): Place[] {
    const out: Place[] = []
    for (const l of this.s.lock) if (l) out.push(l)
    for (const b of this.s.bolts) out.push({ x: b.tx, y: b.ty })
    return out
  }

  step(dt: number, target: Place, exposed: boolean, emit: Emit, now = 0): Hit[] {
    const s = this.s
    const hits: Hit[] = []
    s.up = Math.min(1, Math.max(0, s.up + ((s.wanted ? 1 : -1) * dt) / (s.solo && s.wanted ? ENTRANCE : TURRET.riseSeconds)))
    if (s.dead) for (let i = 0; i < 2; i++) if (s.dead[i]! >= 0) s.dead[i] = s.dead[i]! + dt
    // With the fire written out the guns' lights lie on the arrow: they follow it with next to no lag
    const k = Math.min(1, dt / (s.solo && this.plan ? SOLO.sight.lag : TURRET.aimLag))
    s.aim.x += (target.x - s.aim.x) * k
    s.aim.y += (target.y - s.aim.y) * k
    if (s.overheated) s.heat += dt
    const plan = s.solo ? this.plan : null
    if (plan) {
      const was = s.now ?? now - dt
      s.now = now
      const tick = 1e-6
      s.sight = [this.sightOf(0, now, s.aim), this.sightOf(1, now, s.aim)]
      for (let i = 0; i < 2; i++) if (this.alive(i)) s.angle[i] = Math.atan2(s.sight[i]!.ay - this.at[i]!.y, s.sight[i]!.ax - this.at[i]!.x)
      plan.forEach((shot, n) => {
        const p = this.at[shot.from]!
        if (!this.alive(shot.from) || !s.wanted) return
        if (was < shot.fire - shot.lock - tick && now >= shot.fire - shot.lock - tick) emit('turret-load', p.x, p.y, false)
        if (was < shot.fire - tick && now >= shot.fire - tick) {
          const a = Math.atan2(shot.y - p.y, shot.x - p.x)
          const x0 = p.x + Math.cos(a) * TURRET.barrel
          const y0 = p.y + Math.sin(a) * TURRET.barrel
          s.bolts.push({ id: s.nextId++, from: shot.from, x0, y0, tx: shot.x, ty: shot.y, age: -dt, flight: shot.lands - shot.fire, z: this.surface(shot.x, shot.y), shot: n })
          emit('bolt-fire', x0, y0, false)
        }
      })
    }
    for (let i = 0; i < 2 && !plan; i++) {
      const p = this.at[i]!
      let to = s.lock[i] ?? s.aim
      // One field: the barrel does not swing off the shot's line on the frame of the shot
      const held = s.held?.[i]
      if (held && s.lock[i] === null) {
        const k = ease((s.clock - held.t - HEAVY.hold) / HEAVY.turn)
        to = { x: held.x + (s.aim.x - held.x) * k, y: held.y + (s.aim.y - held.y) * k }
      }
      if (!s.overheated && this.alive(i)) s.angle[i] = Math.atan2(to.y - p.y, to.x - p.x)
    }
    if (this.firing && !plan) {
      s.clock += dt
      for (let i = 0; i < 2; i++) {
        const p = this.at[i]!
        if (!this.alive(i)) continue
        if (s.lock[i] === null && s.clock >= s.next[i]! - this.tune.windup) {
          s.lock[i] = { x: s.aim.x, y: s.aim.y }
          emit('turret-load', p.x, p.y, false)
        }
        if (s.clock >= s.next[i]!) {
          const l = s.lock[i] ?? { x: s.aim.x, y: s.aim.y }
          const a = Math.atan2(l.y - p.y, l.x - p.x)
          const x0 = p.x + Math.cos(a) * TURRET.barrel
          const y0 = p.y + Math.sin(a) * TURRET.barrel
          const d = Math.hypot(l.x - x0, l.y - y0)
          s.bolts.push({ id: s.nextId++, from: i, x0, y0, tx: l.x, ty: l.y, age: 0, flight: Math.max(0.08, (d - (s.solo ? HEAVY.short : 0)) / this.tune.boltSpeed), z: this.surface(l.x, l.y) })
          emit('bolt-fire', x0, y0, false)
          if (s.held) s.held[i] = { x: l.x, y: l.y, t: s.clock }
          s.lock[i] = null
          s.next[i] = s.next[i]! + this.tune.period
          s.late[i] = 0
        }
      }
    }
    for (const b of s.bolts) b.age += dt
    const landed = s.bolts.filter((b) => b.age >= b.flight - 1e-6)
    s.bolts = s.bolts.filter((b) => b.age < b.flight - 1e-6)
    for (const b of landed) {
      const d = Math.hypot(target.x - b.tx, target.y - b.ty)
      const n = Math.hypot(b.tx - b.x0, b.ty - b.y0) || 1
      const written = plan && b.shot !== undefined ? plan[b.shot]! : null
      if (written ? written.hit === true : exposed && d <= TURRET.hitRadius) {
        emit('bolt-hit', target.x, target.y, true)
        hits.push({ x: target.x, y: target.y, dx: (b.tx - b.x0) / n, dy: (b.ty - b.y0) / n })
        s.hits++
        // The key the written hit falls on is charred and stays so (it is not pressed again)
        // (the blast's head ends at his struck side, short of him; the burn lies under him, on the key he stands on)
        if (written) {
          s.scorches.push({ id: b.id, x: target.x, y: target.y, z: this.surface(target.x, target.y), left: TURRET.scorchSeconds, stays: true, hit: [-((b.tx - b.x0) / n) * SOLO.hit.aside, -((b.ty - b.y0) / n) * SOLO.hit.aside, (b.tx - b.x0) / n, (b.ty - b.y0) / n] })
          // Two drops of the splash land on the caps beyond him as small burns that stay, each a frame or two after the hit
          SOLO.hit.drops.forEach((d, i) => s.scorches.push({ id: 5000 + i, x: d.at[0], y: d.at[1], z: this.surface(d.at[0], d.at[1]), left: TURRET.scorchSeconds, stays: true, drop: true, wait: d.after }))
        }
        if (s.hits >= this.maxHits && !written) {
          s.overheated = true
          s.lock = [null, null]
        }
      } else {
        emit('bolt-hit', b.tx, b.ty, false)
        // The burn lies where the blast's fat front is seen to strike: its lead and `strike` px further along its flight
        const on = s.solo ? HEAVY.lead - HEAVY.short + (HEAVY.short > 0 ? 0 : HEAVY.strike) : 0
        // (in the dash a landing leaves no curl of smoke: nothing drifts over the keys he goes to)
        s.scorches.push({ id: b.id, x: b.tx + ((b.tx - b.x0) / n) * on, y: b.ty + ((b.ty - b.y0) / n) * on, z: b.z, left: TURRET.scorchSeconds, ...(written ? { stays: true, dry: written.lands * 60 >= SOLO.dry - 0.5, way: [(b.tx - b.x0) / n, (b.ty - b.y0) / n] as [number, number], again: plan!.some((o) => o !== written && o.lands < written.lands && Math.hypot(o.x - written.x, o.y - written.y) < AGAIN) } : {}) })
      }
    }
    if (!s.wanted) for (const c of s.scorches) if (!c.stays) c.left = Math.min(c.left, TURRET.scorchFade)
    // (the written hit, one step ahead: see `early`)
    if (plan) {
      const b = s.bolts.find((b) => b.shot !== undefined && plan[b.shot]!.hit === true && b.flight - b.age <= dt + 1e-6)
      const n = b ? Math.hypot(b.tx - b.x0, b.ty - b.y0) || 1 : 1
      s.early = b ? { id: b.id, x: target.x, y: target.y, z: this.surface(target.x, target.y), left: TURRET.scorchSeconds, stays: true, hit: [-((b.tx - b.x0) / n) * SOLO.hit.aside, -((b.ty - b.y0) / n) * SOLO.hit.aside, (b.tx - b.x0) / n, (b.ty - b.y0) / n] } : null
    }
    for (const c of s.scorches) {
      // (a drop of the hit's splash is not there until it has landed)
      if ((c.wait ?? 0) > 0) { c.wait = c.wait! - dt; continue }
      c.left = c.stays ? Math.max(STAYS, c.left - dt) : c.left - dt
    }
    s.scorches = s.scorches.filter((c) => c.left > 0)
    return hits
  }

  save(): TurretsState {
    return JSON.parse(JSON.stringify(this.s)) as TurretsState
  }

  load(state: TurretsState): void {
    this.s = JSON.parse(JSON.stringify(state)) as TurretsState
  }

  draw(out: DrawList, lift = 0): void {
    const s = this.s
    for (const c of s.early ? [...s.scorches, s.early] : s.scorches) {
      if ((c.wait ?? 0) > 0) continue
      const d = TURRET.scorch * Math.min(1, c.left / (TURRET.scorchSeconds * 0.5))
      out.push({ id: `scorch-${c.id}`, part: 'turrets', kind: 'disc', x: c.x - d / 2, y: c.y - d / 2, w: d, h: d, z0: c.z + lift, z1: c.z + lift + 0.5, tone: 'dark', v: s.solo ? [c.left / TURRET.scorchSeconds, 0, 0, c.again ? 1 : 0, c.drop ? 2 : c.dry ? 1.25 : 1, ...(c.hit ? c.hit : c.way ? c.way : [])] : [c.left / TURRET.scorchSeconds] })
    }
    if (s.up > 0) {
      for (let i = 0; i < 2; i++) {
        const entry = s.solo && s.wanted ? entranceOf(s.up, i) : null
        const open = entry ? entry.open : ease(s.up / TURRET.hatchShare)
        const rise = entry ? entry.rise : ease((s.up - TURRET.hatchShare) / (1 - TURRET.hatchShare))
        const p = this.at[i]!
        const locked = entry && entry.lock >= 0 && entry.lock < LOCK.seconds ? LOCK.px * Math.exp(-entry.lock / LOCK.tau) * Math.cos((entry.lock / LOCK.seconds) * Math.PI * 3) : 0
        const top = this.base + (heights.turret - this.base) * rise + lift + locked
        const tone = s.overheated ? 'danger' : 'metal'
        const stands = top >= heights.machineMinTop
        const plan = s.solo ? this.plan : null
        const now = s.now ?? 0
        const mine = plan ? plan.filter((q) => q.from === i) : []
        const due = mine.find((q) => q.fire > now + 1e-6)
        const last = mine.filter((q) => q.fire <= now + 1e-6).pop()
        const winding = plan ? !!due && this.alive(i) && now >= due.fire - due.lock : s.lock[i] !== null
        const charge = plan ? (winding ? Math.min(1, (now - (due!.fire - due!.lock)) / due!.lock) : 0) : winding ? Math.min(1, (this.tune.windup - (s.next[i]! - s.clock)) / this.tune.windup) : 0
        const home = i === 0 ? 0 : Math.PI
        const aim = s.angle[i]!
        const a = s.overheated ? (i === 0 ? 0.5 : Math.PI - 0.5) : entry && s.up < 1 ? home + Math.atan2(Math.sin(aim - home), Math.cos(aim - home)) * entry.find : aim
        const first = this.tune.firstShot + (i === 0 ? 0 : this.tune.stagger)
        const since = plan ? (last ? Math.min(1, Math.max(0, now - last.fire)) : 1) : this.firing && s.next[i]! > first + 1e-9 ? Math.min(1, s.clock - (s.next[i]! - this.tune.period)) : 1
        const back = recoilOf(charge, since, this.tune, !!s.solo)
        const shots = plan ? mine.length - mine.filter((q) => q.fire > now + 1e-6).length : Math.round((s.next[i]! - first) / this.tune.period)
        // The red light of the gun: how far along the barrel's line it ends, and its strength. It burns from the moment the barrel is run out until the gun is blown up.
        const sight = plan && s.sight && s.wanted && this.alive(i) && (!entry || entry.out >= 1) ? s.sight[i]! : null
        const reachOf = sight ? Math.hypot(sight.x - p.x, sight.y - p.y) - SOLO.sight.side * (1 - sight.off) : 0
        const heat = s.overheated ? Math.min(1, s.heat / 0.6) : 0
        out.push({
          id: `turret-${i}`, part: 'turrets', kind: 'disc', x: p.x - TURRET.body / 2, y: p.y - TURRET.body / 2, w: TURRET.body, h: TURRET.body, z0: this.base + lift, z1: top, tone, mechanism: stands,
          v: s.solo ? [Math.cos(a), Math.sin(a), charge, since, heat, back, open, shots, s.dead ? s.dead[i]! : -1, entry ? entry.lamp : 0, entry ? entry.out : 1, reachOf, sight ? sight.on : 0, sight ? sight.beam : 0, sight ? sight.from ?? LETTERS.muzzle : LETTERS.muzzle, ...[0, 1, 2, 3].map((n) => sight?.gaps?.[n] ?? 0)] : [Math.cos(a), Math.sin(a), charge, since, heat, back, open, shots]
        })
        const reach = TURRET.barrel / 2 + 14 - back
        const cx = p.x + Math.cos(a) * reach
        const cy = p.y + Math.sin(a) * reach
        out.push({ id: `turret-${i}-barrel`, part: 'turrets', kind: 'box', x: cx - TURRET.barrel / 2, y: cy - 10, w: TURRET.barrel, h: 20, z0: top - 28, z1: top - 4, r: 3, rot: a, tone: 'dark', mechanism: stands })
        const tip = TURRET.barrel + 8 - back
        out.push({ id: `turret-${i}-muzzle`, part: 'turrets', kind: 'box', x: p.x + Math.cos(a) * tip - 7, y: p.y + Math.sin(a) * tip - 15, w: 14, h: 30, z0: top - 32, z1: top, r: 3, rot: a, tone: 'raised', mechanism: stands })
        out.push({ id: `turret-${i}-head`, part: 'turrets', kind: 'disc', x: p.x - 30, y: p.y - 30, w: 60, h: 60, z0: top - 2, z1: top, tone: s.overheated ? 'danger' : 'dark', mechanism: stands })
        if (winding) {
          const mx = p.x + Math.cos(a) * (TURRET.barrel + 26 - back)
          const my = p.y + Math.sin(a) * (TURRET.barrel + 26 - back)
          const g = 10 + back
          out.push({ id: `turret-${i}-charge`, part: 'turrets', kind: 'ball', x: mx - g / 2, y: my - g / 2, w: g, h: g, z0: top - 17 - g / 2, z1: top - 17 + g / 2, tone: 'light' })
        }
        if (s.overheated) {
          for (let j = 0; j < 3; j++) {
            const u = (s.heat * 0.6 + j / 3) % 1
            const d = 16 + 26 * u
            out.push({ id: `turret-${i}-steam-${j}`, part: 'turrets', kind: 'ball', x: p.x - d / 2 + (j - 1) * 14, y: p.y - d / 2 - u * 50, w: d, h: d, z0: top + 10 + u * 90, z1: top + 10 + u * 90 + d, tone: 'glass' })
          }
        }
      }
    }
    const k = this.tune.size
    for (const b of s.bolts) {
      const u = Math.min(1, b.age / b.flight)
      const a = Math.atan2(b.ty - b.y0, b.tx - b.x0)
      const lead = s.solo ? HEAVY.lead : 0
      const far = 1 - (s.solo ? HEAVY.short : 0) / (Math.hypot(b.tx - b.x0, b.ty - b.y0) || 1)
      const x = b.x0 + (b.tx - b.x0) * u * far + Math.cos(a) * lead
      const y = b.y0 + (b.ty - b.y0) * u * far + Math.sin(a) * lead
      const z = TURRET.muzzleHeight + (b.z + 10 - TURRET.muzzleHeight) * u + lift
      const len = TURRET.bolt
      const cx = x - Math.cos(a) * len * 0.5
      const cy = y - Math.sin(a) * len * 0.5
      const tx = x - Math.cos(a) * (len + 14)
      const ty = y - Math.sin(a) * (len + 14)
      out.push({ id: `bolt-${b.id}-edge`, part: 'turrets', kind: 'capsule', x: cx - len / 2 - 5, y: cy - 13 * k, w: len + 10, h: 26 * k, z0: z - 10, z1: z + 6, rot: a, tone: 'dark' })
      out.push({ id: `bolt-${b.id}-tail`, part: 'turrets', kind: 'capsule', x: tx - 18, y: ty - 4, w: 36, h: 8, z0: z - 6, z1: z + 2, rot: a, tone: 'dark' })
      out.push({ id: `bolt-${b.id}`, part: 'turrets', kind: 'capsule', x: cx - len / 2, y: cy - 8 * k, w: len, h: 16 * k, z0: z - 8, z1: z + 9, rot: a, tone: 'light', v: s.solo ? [u, Math.min(1, b.age / 0.05), b.age, b.id, k, 1] : [u, Math.min(1, b.age / 0.05), b.age, b.id, k] })
    }
  }
}
