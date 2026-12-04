import re,io
p='src/pages/step1/resume/script.ts'
t=open(p).read()
def rep(a,b,n=1):
    global t
    assert t.count(a)==n, (a[:60], t.count(a))
    t=t.replace(a,b)
rep("import { filmFrameNow } from '../../../boss/film/cues'\n","")
rep("""// How much later than before change note 002 the film's bite and all that follows it come, in seconds: the room the new beats before the bite take. The tug, the loss and the strips keep their shape and their length.
export const LATE = 1.5
// How long the film holds on "Resume received" before the page turns, in seconds: the room the narrator's line on that message takes. The unit ends half a second after the turn starts.
export const HOLD = 5.5
""","""// How much later than before change note 002 the film's bite and all that follows it come, in seconds: the room the beats before the bite take, with the slower start of change note 012. The tug keeps its shape and its length.
export const LATE = 2.6
// How long the film holds on "Resume received" before the page turns, in seconds: the room the narrator's line on that message takes. The unit ends half a second after the turn starts.
export const HOLD = 5.48
""")
rep("""export const RESUME_TIMES = { paperSlide: 0.42, bite: 0.4, tugFilm: 4.52, lost: 0.3, lostFilm: 0.84 }
// Change note 012, items 14, 16 and 17, on a frame of the real film alone: the bite comes `late` seconds after the drop of the old film, the arrow is dragged to the mouth over `drag` seconds and goes through the cutters in `through`, its strips coming out below in the same frames; they lie `lie` seconds before they gather. The arrow comes back whole in the tray, `off` px north of where it used to, and drags itself as far as it used to.
export const REAL = { late: 2.6, drag: 1.1, through: 0.5, lie: 0.4, hold: 5.04, off: 50 }
const lens = (): boolean => filmFrameNow() !== null
export const lateNow = (): number => (lens() ? REAL.late : LATE)
export const lostNow = (): number => (lens() ? REAL.drag : RESUME_TIMES.lostFilm)
""","""export const RESUME_TIMES = { paperSlide: 0.42, bite: 0.4, tugFilm: 4.52, lost: 0.3, lostFilm: 1.1 }
// Change note 012, items 14, 16 and 17, in the film (film mode, so the cut list has the frames the picture has; the live site has none of it): the arrow is dragged to the mouth over `lostFilm` seconds and goes through the cutters in `through`, its strips coming out below in the same frames; they lie `lie` seconds before they gather. The arrow comes back whole in the tray, `off` px north of where it used to, and drags itself as far as it used to.
export const REAL = { through: 0.5, lie: 0.4, off: 50 }
""")
rep("""const SITE = mouthOf(SITE_SLOT, false)
const FILM = mouthOf(FILM_SLOT, true)
export const mouthNow = (): Mouth => (filmFrameNow() !== null ? FILM : SITE)
""","""const SITE = mouthOf(SITE_SLOT, false)
const FILM = mouthOf(FILM_SLOT, true)
// The film's place of the mouth and its timing go by the mode the page runs in; what the machine looks like goes by the film's lens, where it is drawn.
export const mouthFor = (film: boolean): Mouth => (film ? FILM : SITE)
""")
rep("""const REAL_SHRED: typeof SHRED = { in: 0.1, gone: REAL.through, strips: 0, pile: 0, pileSeconds: REAL.through + REAL.lie, empty: 0.66, emptySeconds: 0.75, hold: 0.3, zip: REAL.through + REAL.lie, zipSeconds: 1.0, end: REAL.through + REAL.lie + 1.02 }
export const shredNow = (): typeof SHRED => (lens() ? REAL_SHRED : SHRED)
""","""// The film's: the drop zone is wiped from the moment the arrow is through, so "Resume received" stands where the narrator's line on it starts.
export const FILM_SHRED: typeof SHRED = { in: 0.1, gone: REAL.through, strips: 0, pile: 0, pileSeconds: REAL.through + REAL.lie, empty: REAL.through, emptySeconds: 0.62, hold: 0.15, zip: REAL.through + REAL.lie, zipSeconds: 1.0, end: REAL.through + REAL.lie + 1.02 }
export const shredFor = (film: boolean): typeof SHRED => (film ? FILM_SHRED : SHRED)
""")
rep("""// The film before the bite, every time a second of the unit: a wind-up where it stands, a strut to Browse files, a look at the ordinary field, the press; a start at the folder, a walk to the file, the pick; proud, it struts back to stand by its sheet in the drop zone and dusts itself off; the wind makes it start and it runs after the sheet. `drop` is the second the wind lets the sheet go over the slot.
export const RESUME = {
  look: -1, leave: 17.8, walk: [18.0, 18.5] as [number, number], on: { x: 12, y: 6 }, press: 18.75,
  see: 18.87, toFile: [18.96, 19.26] as [number, number], file: { x: -8, y: -4 }, pick: 19.4,
  proud: 19.56, back: [19.66, 20.06] as [number, number], beside: { x: 58, y: 66 }, dust: 20.1,
  gust: 20.26, chase: [20.48, 20.92] as [number, number], near: { x: -96, y: -176 },
  raise: 0, high: 0, drop: 19.52 + LATE
}
""","""// The film before the bite, every time a second of the unit: it looks at the new field where it stands, winds up and walks to Browse files in more than a second (change note 012, item 14), a look at the ordinary field, the press; a start at the folder, a walk to the file, the pick; proud, it struts back to stand by its sheet in the drop zone and dusts itself off; the wind makes it start and it runs after the sheet. `drop` is the second the wind lets the sheet go over the slot.
export const RESUME = {
  look: 18.02, leave: 18.3, walk: [18.5, 19.6] as [number, number], on: { x: 12, y: 6 }, press: 19.85,
  see: 19.97, toFile: [20.06, 20.36] as [number, number], file: { x: -8, y: -4 }, pick: 20.5,
  proud: 20.66, back: [20.76, 21.16] as [number, number], beside: { x: 58, y: 66 }, dust: 21.2,
  gust: 21.36, chase: [21.58, 22.02] as [number, number], near: { x: -96, y: -176 },
  raise: 0, high: 0, drop: 19.52 + LATE
}
""")
rep("""export const TEMPER = temperOf(LATE)
const TEMPER_SITE = TEMPER
const REAL_TEMPER = temperOf(REAL.late)
// The real film's start, slower: it looks at the new field where it stands, winds up, and walks to Browse files in more than a second; from the press on every beat keeps its length and comes that much later.
const REAL_RESUME: typeof RESUME = {
  ...RESUME, look: 18.02, leave: 18.3, walk: [18.5, 19.6], press: 19.85,
  see: 19.97, toFile: [20.06, 20.36], pick: 20.5,
  proud: 20.66, back: [20.76, 21.16], dust: 21.2,
  gust: 21.36, chase: [21.58, 22.02], drop: 19.52 + REAL.late
}
export const resumeNow = (): typeof RESUME => (lens() ? REAL_RESUME : RESUME)
""","""export const TEMPER = temperOf(LATE)
""")
rep("""function tugPoint(tau: number): { x: number; y: number } {
  const { SLOT } = mouthNow()
""","""function tugPoint(tau: number): { x: number; y: number } {
  const { SLOT } = FILM
""")
rep("""  const { SLOT, PILE } = mouthNow()
  const RESUME = resumeNow()
  const TEMPER = lens() ? REAL_TEMPER : TEMPER_SITE
  const SHRED = shredNow()
  const lostFor = lostNow()
""","""  const { SLOT, PILE } = FILM
  const SHRED = FILM_SHRED
  const lostFor = RESUME_TIMES.lostFilm
""")
rep("  const off = TRUDGE.y + (lens() ? REAL.off : 0)\n","  const off = TRUDGE.y + REAL.off\n")
rep("SHRED.hold + (lens() ? REAL.hold : HOLD)","SHRED.hold + HOLD")
rep("  const f = mouthNow().FRAME\n","  const f = FILM.FRAME\n")
rep("""export const CAMERA = { in: [20.28, 21.2] as [number, number], key: 23.025, out: [26.2 + LATE, 26.8 + LATE] as [number, number] }
const CAMERA_SITE = CAMERA
const REAL_CAMERA: typeof CAMERA = { in: [21.38, 22.3], key: CAMERA.key + REAL.late - LATE, out: [28.9, 29.5] }
""","""export const CAMERA = { in: [21.38, 22.3] as [number, number], key: 24.125, out: [28.9, 29.5] as [number, number] }
""")
rep("  const CAMERA = lens() ? REAL_CAMERA : CAMERA_SITE\n","")
open(p,'w').write(t)

p='src/pages/step1/resume/index.ts'
t=open(p).read()
rep("import { FLOW, FRINGE, lostNow, mouthNow, REAL, resumeNow, RESUME_TIMES as TIMES, shredNow, TUG, tugCurve, tugReach, WIND } from './script'","import { FLOW, FRINGE, mouthFor, RESUME, RESUME_TIMES as TIMES, shredFor, TUG, tugCurve, tugReach, WIND } from './script'")
rep("""  const { SLOT, BITE, HOOD, PILE, film } = mouthNow()
  const RESUME = resumeNow()
  const SHRED = shredNow()
  const LOST = lostNow()
""","""  // The film's place and timing go by the mode the stage runs in, set at every reset and load; the machine's look goes by the film's lens as the stage was made.
  const look = filmFrameNow() !== null
  let { SLOT, BITE, HOOD, PILE, film } = mouthFor(false)
  let SHRED = shredFor(false)
  const LOST = TIMES.lostFilm
""")
rep("""  const windEnd = { x: BITE.x - 10, y: BITE.y - 58 }
""","""  let windEnd = { x: BITE.x - 10, y: BITE.y - 58 }
""")
rep("""  const stand = { x: SLOT.cx + CHASE.x, y: SLOT.cy + CHASE.y }
  const near = { x: SLOT.cx + CHASE.nx, y: SLOT.cy + CHASE.ny }
""","""  let stand = { x: SLOT.cx + CHASE.x, y: SLOT.cy + CHASE.y }
  let near = { x: SLOT.cx + CHASE.nx, y: SLOT.cy + CHASE.ny }
  const tune = (mode: Mode): void => {
    ;({ SLOT, BITE, HOOD, PILE, film } = mouthFor(mode === 'film'))
    SHRED = shredFor(mode === 'film')
    windEnd = { x: BITE.x - 10, y: BITE.y - 58 }
    stand = { x: SLOT.cx + CHASE.x, y: SLOT.cy + CHASE.y }
    near = { x: SLOT.cx + CHASE.nx, y: SLOT.cy + CHASE.ny }
  }
""")
rep("""    const film = s.mode === 'film'
    const lens = mouthNow().film
""","""    const film = s.mode === 'film'
    const lens = film
""")
rep("""    reset(mode: Mode, seed: number) {
      s = fresh(mode, seed)
    },""","""    reset(mode: Mode, seed: number) {
      tune(mode)
      s = fresh(mode, seed)
    },""")
rep("""      s = JSON.parse(JSON.stringify(state)) as State
""","""      s = JSON.parse(JSON.stringify(state)) as State
      tune(s.mode)
""")
# look uses
rep("        const slot = film ? machineShapes(","        const slot = look ? machineShapes(")
rep("""      strips(out)
      if (film) {
        drafts(out)""","""      strips(out)
      if (look) {
        drafts(out)""")
rep("...(s.flow.plate > 0 && !film ? ['shredder'] : [])","...(s.flow.plate > 0 && !look ? ['shredder'] : [])")
rep("""  const strips = (out: DrawList): void => {
    if (film) {""","""  const strips = (out: DrawList): void => {
    if (look) {""")
if 'filmFrameNow' not in t.split('export function makeResume')[0]:
    t=t.replace("import { FLOW, FRINGE,","import { filmFrameNow } from '../../../boss/film/cues'\nimport { FLOW, FRINGE,",1)
open(p,'w').write(t)
