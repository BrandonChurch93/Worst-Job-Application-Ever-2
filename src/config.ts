// The one typed copy of config/showcase.json, checked at startup.
// No other file holds a number, an id, a name or an approved image path that the config holds.
import raw from '../config/showcase.json'
import order from './film-order.json'
import { FIGHT_EXTRA, FIGHT_LONG, FIGHT_UNIT, fightFilm, fileFilm } from './film-clock'

export type Config = typeof raw

// The film's one switch on its order, src/film-order.json. Off, the config is the file as it is. On, the film reads no Step 2: the unit and its beats are left out
// of film.units and film.beats, and the file keeps them. The frames of the film as the file has it stay the numbers every scene is written in (unitStart, sourceFrame).
const OUT: readonly string[] = order.cutStep2 ? ['step2'] : []
const startIn = (units: readonly { id: string; seconds: number }[], id: string): number => {
  let t = 0
  for (const u of units) {
    if (u.id === id) return t
    t += u.seconds
  }
  throw new Error(`No page called "${id}" in film.units`)
}
const ids = raw.film.units.map((u) => u.id)
const seam: readonly (string | undefined)[] = OUT.length ? [ids[ids.indexOf(OUT[0]!) - 1], ids[ids.indexOf(OUT[OUT.length - 1]!) + 1]] : []
// The opening on the careers page as the film plays it, also of src/film-order.json: 'scroll' is the config as it is. Another way gives the unit its own length
// and its four beats their own times; src/pages/marketing/opening.ts holds what the page does with it.
export type OpeningWay = 'scroll' | 'hold' | 'light'
export const OPENING_WAY = order.opening as OpeningWay
const way = OPENING_WAY === 'scroll' ? null : order.openings[OPENING_WAY]
const FIRST = raw.film.units[0]!.id
const firstBeats = raw.film.beats.filter((b) => b.unit === FIRST)
const firstEnd = raw.film.units[0]!.seconds
const lastFrom = firstBeats[firstBeats.length - 1]!.from
const openingBeats = (b: (typeof raw.film.beats)[number]): (typeof raw.film.beats)[number] => {
  if (!way || b.unit !== FIRST) return b
  const k = firstBeats.indexOf(b)
  const press = way.seconds - (firstEnd - lastFrom)
  const cuts = [0, firstBeats[0]!.to, way.second, press, way.seconds]
  return { ...b, from: cuts[k]!, to: cuts[k + 1]!, event: k === 1 ? null : b.event }
}
// The seconds the arrow lies beaten on the result card of the pinball step before it presses Continue (change note 013 item 7), also of src/film-order.json.
// film.units keeps its number: the film's pinball unit and its last beat are that much longer here, and 0 when the rest is off.
// The least samples of a film frame over whose shutter the page scrolls (film only): a scroll drawn from fewer samples shows as doubled print.
export const SCROLL_SAMPLES = order.scrollSamples
export type PinballView = 'near' | 'lean' | 'above' | 'straight'
export const PINBALL_VIEW = order.pinballRest.view as PinballView
export const PINBALL_REST = PINBALL_VIEW === 'straight' ? 0 : order.pinballRest.seconds[PINBALL_VIEW]
export const PINBALL_CARD: string = order.pinballRest.card
// The seconds of film the slowed moments of the pinball step add (item 6): the step's own seconds stay, the film shows some of them at a lower rate.
export const PINBALL_SLOW = order.pinballSlow.on ? order.pinballSlow.seconds : 0
// The frames the film leaves out of the vacuum (change note 013 item 4), also of src/film-order.json: `first` to `last` of its unit, both ends, counted from the unit's first frame. Off, none.
export const VACUUM_CUT = { ...order.vacuumCut, frames: order.vacuumCut.on ? order.vacuumCut.last - order.vacuumCut.first + 1 : 0 } as const
const CUT_SECONDS = VACUUM_CUT.frames / raw.film.fps
const CUT_FROM = VACUUM_CUT.first / raw.film.fps
const cutAt = (s: number): number => (CUT_SECONDS > 0 && s > CUT_FROM ? Math.max(CUT_FROM, Number((s - CUT_SECONDS).toFixed(9))) : s)
const cutOut = <B extends { unit: string; from: number; to: number }>(b: B): B => (CUT_SECONDS > 0 && b.unit === VACUUM_CUT.unit ? { ...b, from: cutAt(b.from), to: cutAt(b.to) } : b)
// The second of its unit, as the film plays it, of a second of a page: what lies past the cut is that much sooner, what lies in it falls on the cut.
export const playedSeconds = (unit: string, page: number): number => (unit === VACUUM_CUT.unit ? cutAt(page) : page)
// The second of a page for a second of its unit as the film plays it: past the cut the page is that much further on.
export const pageSeconds = (unit: string, played: number): number => (CUT_SECONDS > 0 && unit === VACUUM_CUT.unit && played >= CUT_FROM - 1e-9 ? played + CUT_SECONDS : played)
const LONGER = PINBALL_REST + PINBALL_SLOW
const RESTS = 'pinball'
const restBeats = raw.film.beats.filter((b) => b.unit === RESTS)
// The slowed moment ends at `after` seconds of the step: the beat it lies in ends that much later and every later beat of the unit comes that much later. The rest is added to the last beat.
const SLOW_AFTER = order.pinballSlow.after
const rested = (b: (typeof raw.film.beats)[number]): (typeof raw.film.beats)[number] =>
  LONGER > 0 && b.unit === RESTS
    ? { ...b, from: b.from + (b.from >= SLOW_AFTER ? PINBALL_SLOW : 0), to: b.to + (b.to >= SLOW_AFTER ? PINBALL_SLOW : 0) + (b === restBeats[restBeats.length - 1] ? PINBALL_REST : 0) }
    : b
// The fight at the length of its score (src/film/fight.ts): the boss's unit is that much longer here and its beats fall where the film plays them. film.units keeps its number.
const fightFirst = Math.round(startIn(raw.film.units, FIGHT_UNIT) * raw.film.fps)
const fought = (seconds: number): number => (Math.round(fightFilm(fightFirst + seconds * raw.film.fps)) - fightFirst) / raw.film.fps
const long = (b: (typeof raw.film.beats)[number]): (typeof raw.film.beats)[number] => (FIGHT_LONG && b.unit === FIGHT_UNIT ? { ...b, from: fought(b.from), to: fought(b.to) } : b)
// The borders of some beats as the film has them (film only): the beats of the file keep their numbers and their unit its length.
const BORDERS = order.beatBorders.on ? (order.beatBorders.at as Record<string, { from?: number; to?: number }>) : null
const bordered = (b: (typeof raw.film.beats)[number]): (typeof raw.film.beats)[number] => (BORDERS?.[b.id] ? { ...b, ...BORDERS[b.id] } : b)
// The frames the wait panel of the Decision page stands longer in the film before its counter spins, also of src/film-order.json (film only; 0 when off).
// The unit is that much longer here, its first beat ends that much later and every later beat of it comes that much later; film.units of the file keeps its number.
export const DECISION_WAIT = { unit: order.decisionWait.unit, frames: order.decisionWait.on ? order.decisionWait.frames : 0 } as const
const WAIT_SECONDS = DECISION_WAIT.frames / raw.film.fps
const WAIT_FIRST = raw.film.beats.find((b) => b.unit === DECISION_WAIT.unit)!
const later = (s: number): number => Number((s + WAIT_SECONDS).toFixed(9))
const waited = <B extends { id: string; unit: string; from: number; to: number }>(b: B): B => (WAIT_SECONDS > 0 && b.unit === DECISION_WAIT.unit ? { ...b, from: b.id === WAIT_FIRST.id ? b.from : later(b.from), to: later(b.to) } : b)
const uncutUnits = raw.film.units.filter((u) => !OUT.includes(u.id)).map((u) => (way && u.id === FIRST ? { ...u, seconds: way.seconds } : LONGER > 0 && u.id === RESTS ? { ...u, seconds: u.seconds + LONGER } : FIGHT_LONG && u.id === FIGHT_UNIT ? { ...u, seconds: u.seconds + FIGHT_EXTRA / raw.film.fps } : u))
  .map((u) => (WAIT_SECONDS > 0 && u.id === DECISION_WAIT.unit ? { ...u, seconds: later(u.seconds) } : u))
export const FILM_CUT = { step2: order.cutStep2, units: OUT, beats: raw.film.beats.filter((b) => OUT.includes(b.unit)).map((b) => b.id), seam }
const units = uncutUnits.map((u) => (CUT_SECONDS > 0 && u.id === VACUUM_CUT.unit ? { ...u, seconds: cutAt(u.seconds) } : u))
const uncutBeats = raw.film.beats.filter((b) => !OUT.includes(b.unit)).map(bordered).map(openingBeats).map(rested).map(long).map(waited)
const CHANGED = OUT.length || way || LONGER > 0 || FIGHT_LONG || BORDERS || CUT_SECONDS > 0 || WAIT_SECONDS > 0
export const config: Config = CHANGED ? { ...raw, film: { ...raw.film, units, beats: uncutBeats.map(cutOut) } } : raw
// The film's units and beats before the vacuum's cut: the seconds of the cut page itself, which runs every one of them. The film itself where the cut is off.
export const filmUncut: Pick<Config['film'], 'units' | 'beats'> = CUT_SECONDS > 0 ? { units: uncutUnits, beats: uncutBeats } : config.film
export const allBeats = raw.film.beats
// The frame of the film as the file has it that a frame of the film as it is played stands for: the same moment of the same unit.
// `held`: a unit longer here than in the file stays on its own last frame there, so that no reader of the film's frame takes its tail for the next unit.
export const sourceFrame = (frame: number, held = false): number => {
  let t = 0
  for (const u of config.film.units) {
    const first = Math.round(t * raw.film.fps)
    t += u.seconds
    if (frame < Math.round(t * raw.film.fps) || u === config.film.units[config.film.units.length - 1]) {
      const start = Math.round(startIn(raw.film.units, u.id) * raw.film.fps)
      const own = Math.round(raw.film.units.find((x) => x.id === u.id)!.seconds * raw.film.fps)
      const cut = u.id === VACUUM_CUT.unit && frame - first >= VACUUM_CUT.first ? VACUUM_CUT.frames : 0
      const waitAt = Math.round(WAIT_FIRST.to * raw.film.fps)
      const wait = u.id === DECISION_WAIT.unit && frame - first >= waitAt ? Math.min(frame - first - waitAt + 1, DECISION_WAIT.frames) : 0
      const into = FIGHT_LONG && u.id === FIGHT_UNIT ? fileFilm(start + frame - first) - start : frame - first + cut - wait
      return start + (held ? Math.min(into, own - 1) : into)
    }
  }
  return frame
}

// The same frame of the film as it is played, counted as the file counts: its unit starts on its own first frame of the file.
export const ownFrame = (frame: number): number => {
  let t = 0
  for (const u of config.film.units) {
    const first = Math.round(t * raw.film.fps)
    t += u.seconds
    if (frame < Math.round(t * raw.film.fps) || u === config.film.units[config.film.units.length - 1]) return Math.round(startIn(raw.film.units, u.id) * raw.film.fps) + frame - first
  }
  return frame
}

export interface Checks {
  // Every file under references/approved/, as the build's index lists them. Null where the folder does not exist: the host never gets it.
  approved: string[] | null
  // The table of events to cues, from src/audio/cues.ts.
  eventCues: Record<string, string>
  // The film over film.maxSeconds is carried as a known problem where this is set: the site still starts.
  carryLength?: boolean
}

const TOP_KEYS = ['name', 'slug', 'seed', 'repo', 'host', 'employer', 'table', 'applicant', 'film', 'intro', 'formats', 'platform', 'export', 'previewFilm', 'tiers', 'cursor',
  'cameras', 'layout', 'sim', 'live', 'perf', 'assetSets', 'units', 'lookLockUnit', 'buildOrderAfterLookLock', 'settledAll', 'keys', 'sheets', 'stills', 'references', 'detail',
  'assets', 'audio', 'quality', 'critics', 'status', 'budget', 'sandbox', 'deliver', 'links', 'scale', 'settledUnit']
const DEEP_KEYS = ['film.fps', 'film.previewFps', 'film.shutterDegrees', 'film.maxSeconds', 'film.units', 'film.beats', 'film.unitTuneFraction', 'film.beatToleranceSeconds',
  'formats.master.width', 'formats.master.height', 'formats.hd.width', 'formats.hd.height', 'formats.preview.width', 'formats.preview.height',
  'tiers.draft.samplesPerFrame', 'tiers.review.samplesPerFrame', 'tiers.final.samplesPerFrame', 'cursor.heightPxAt1080', 'cursor.armsOnlyInBeat', 'cameras.home.fovDeg',
  'sim.stepHz', 'sim.checkpointSeconds', 'audio.sfx', 'audio.narratorMaxWordsPerSecond', 'audio.lineGapSeconds', 'budget.runHours', 'budget.phaseHours',
  'deliver.cardLoop.fps', 'deliver.cardLoop.seconds', 'deliver.cardLoop.candidates', 'references.approved', 'quality.passScore', 'critics.maxImageLongEdgePx',
  'budget.afterReviewHours', 'budget.reserveHours', 'budget.reviewRoundHours', 'budget.continueHours', 'budget.extendHours', 'budget.statusMaxGapMinutes', 'export.files',
  'film.hookSeconds', 'status.maxPictures', 'status.minGapMinutes', 'scale.sizes', 'scale.grid', 'scale.heights', 'scale.kinds', 'live.quality', 'lookLockUnit']

const get = (o: unknown, path: string): unknown => path.split('.').reduce<unknown>((v, k) => (v !== null && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined), o)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const whole = (a: number, b: number) => b > 0 && near(a / b, Math.round(a / b))

// Every reason the config cannot be used, in plain words. An empty list means it is sound.
export function configProblems(c: Config, checks: Checks): string[] {
  const out: string[] = []
  for (const k of TOP_KEYS) if (get(c, k) === undefined) out.push(`config: the key "${k}" is missing`)
  for (const k of DEEP_KEYS) if (get(c, k) === undefined) out.push(`config: the key "${k}" is missing`)
  if (out.length) return out

  const filmUnits = new Set(c.film.units.map((u) => u.id))
  const units = new Set(c.units.map((u) => u.id))
  const beats = new Set([...c.film.beats.map((b) => b.id), ...FILM_CUT.beats])
  const cameras = new Set([...Object.keys(c.cameras), 'film'])
  const keys = new Set(c.keys.map((k) => k.id))

  for (const b of c.film.beats) if (!filmUnits.has(b.unit)) out.push(`config: beat "${b.id}" names the unit "${b.unit}", which film.units does not have`)
  for (const k of c.keys) {
    if (!units.has(k.unit)) out.push(`config: key "${k.id}" names the unit "${k.unit}", which does not exist`)
    if (!beats.has(k.beat)) out.push(`config: key "${k.id}" names the beat "${k.beat}", which does not exist`)
    if (!cameras.has(k.camera)) out.push(`config: key "${k.id}" names the camera "${k.camera}", which does not exist`)
  }
  for (const s of c.sheets as { id: string; unit: string; camera?: string }[]) {
    if (!units.has(s.unit)) out.push(`config: sheet "${s.id}" names the unit "${s.unit}", which does not exist`)
    if (s.camera !== undefined && !cameras.has(s.camera)) out.push(`config: sheet "${s.id}" names the camera "${s.camera}", which does not exist`)
  }
  for (const s of c.stills as { id: string; unit: string; camera: string; beat?: string }[]) {
    if (!units.has(s.unit)) out.push(`config: still "${s.id}" names the unit "${s.unit}", which does not exist`)
    if (s.beat !== undefined && !beats.has(s.beat)) out.push(`config: still "${s.id}" names the beat "${s.beat}", which does not exist`)
    if (!cameras.has(s.camera)) out.push(`config: still "${s.id}" names the camera "${s.camera}", which does not exist`)
  }

  let total = 0
  for (const u of c.film.units) {
    total += u.seconds
    const mine = c.film.beats.filter((b) => b.unit === u.id).sort((a, b) => a.from - b.from)
    if (!mine.length) {
      out.push(`config: the page "${u.id}" has no beats`)
      continue
    }
    if (!near(mine[0]!.from, 0)) out.push(`config: the beats of "${u.id}" do not start at zero`)
    for (let i = 1; i < mine.length; i++) {
      const a = mine[i - 1]!
      const b = mine[i]!
      if (b.from > a.to + 1e-9) out.push(`config: there is a gap between the beats "${a.id}" and "${b.id}"`)
      if (b.from < a.to - 1e-9) out.push(`config: the beats "${a.id}" and "${b.id}" overlap`)
    }
    for (const b of mine) if (!(b.to > b.from)) out.push(`config: the beat "${b.id}" has no length`)
    if (!near(mine[mine.length - 1]!.to, u.seconds)) out.push(`config: the beats of "${u.id}" end at ${mine[mine.length - 1]!.to} s and the page is ${u.seconds} s long`)
  }
  if (total > c.film.maxSeconds + 1e-9 && !checks.carryLength) out.push(`config: film.units adds up to ${total} s, which is more than film.maxSeconds, ${c.film.maxSeconds} s`)

  const phaseTotal = Object.values(c.budget.phaseHours).reduce((s, v) => s + v, 0)
  if (!near(phaseTotal, c.budget.runHours)) out.push(`config: budget.phaseHours adds up to ${phaseTotal} h and budget.runHours is ${c.budget.runHours} h`)

  if (!whole(c.film.fps, c.film.previewFps)) out.push(`config: film.fps, ${c.film.fps}, is not a whole multiple of film.previewFps, ${c.film.previewFps}`)
  if (!whole(c.film.fps, c.deliver.cardLoop.fps)) out.push(`config: film.fps, ${c.film.fps}, is not a whole multiple of deliver.cardLoop.fps, ${c.deliver.cardLoop.fps}`)

  if (!beats.has(c.cursor.armsOnlyInBeat)) out.push(`config: cursor.armsOnlyInBeat, "${c.cursor.armsOnlyInBeat}", is not a beat`)
  for (const id of c.deliver.cardLoop.candidates) if (!keys.has(id)) out.push(`config: deliver.cardLoop.candidates names "${id}", which is not a key`)

  const cues = new Set(c.audio.sfx.map((s) => s.id))
  for (const [event, cue] of Object.entries(checks.eventCues)) if (!cues.has(cue)) out.push(`sound: the event "${event}" names the cue "${cue}", which audio.sfx does not have`)

  if (checks.approved === null) return out
  const approved = new Set(checks.approved)
  const images = [...c.keys.map((k) => k.image), ...c.sheets.map((s) => s.image), ...Object.values(c.references.approved)]
  for (const image of new Set(images)) if (!approved.has(image)) out.push(`config: the approved image "${image}" is missing`)
  return out
}

export function fail(problems: string[]): never {
  throw new Error(`The site cannot start. ${problems.length} problem${problems.length === 1 ? '' : 's'}:\n- ${problems.join('\n- ')}`)
}

// Small readers the rest of the code uses instead of reaching into the config by hand.
export const stepHz = config.sim.stepHz
export const filmSeconds = () => config.film.units.reduce((s, u) => s + u.seconds, 0)
export const unitStart = (id: string) => startIn(raw.film.units, id)
export const filmStart = (id: string) => startIn(config.film.units, id)
export const beat = (id: string) => {
  const b = config.film.beats.find((x) => x.id === id)
  if (!b) throw new Error(`No beat called "${id}"`)
  return b
}
export const formatById = (id: string): { id: string; width: number; height: number } => {
  for (const [key, f] of Object.entries(config.formats)) if (f.id === id || key === id) return f
  throw new Error(`No format called "${id}"`)
}
export const tierSamples = (tier: string): number => {
  const t = (config.tiers as Record<string, { samplesPerFrame: number }>)[tier]
  if (!t) throw new Error(`No tier called "${tier}"`)
  return t.samplesPerFrame
}
