import * as THREE from 'three'
import build from 'virtual:build-info'
import register from '../parts/PARTS.json'
import { config, configProblems, fail, filmStart, filmUncut, formatById, ownFrame, pageSeconds, sourceFrame, stepHz, tierSamples, unitStart, SCROLL_SAMPLES } from './config'
import { FIGHT_LONG, FIGHT_UNIT, fightFilm, fileFilm, playedFrameNow, setPlayedFrame } from './film/fight'
import { contentProblems, copy, narration, type LayoutNode } from './copy'
import { eventCues } from './audio/cues'
import { setFilmFrame } from './boss/film/cues'
import { arrowSample } from './film-sharp'
import { roomLightApply } from './arena/roomlight'
import { assetSet, type AssetSet } from './core/assets'
import { pageReady, showPage, stageLoading } from './core/load'
import { Engine, LightRig, type Shot } from './core/renderer'
import { samples } from './core/sampler'
import type { TargetKind } from './core/accumulator'
import { restPose, type CursorPose } from './cursor/body'
import { cursorSheet } from './cursor/sheets'
import { EVENT_TRAIL, applyView, isView, type ViewContext, type ViewEvent } from './diagnostics/views'
import { makeLoop, makeOpening, type FilmPiece, type LoopPiece, type OpeningPiece } from './film'
import { innerOf, sceneAt } from './film/scenes'
import { pagePrepared, pages, preparePages, unitPages } from './pages'
import { setLiveMarks } from './pages/step4/marks'
import { websiteLevel } from './real'
import type { Scene } from './scenes/types'
import { loadTable } from './table/real/assets'
import { look } from './post/look'
import { studioEnvironment } from './post/studio'
import { Hole, holeApi } from './shell/hole'
import { PageView } from './shell/view'
import { layoutProblems } from './shell/layout'
import { FONTS } from './shell/metrics'
import { loadFont } from './shell/type'
import type { QualityId } from './core/quality'
import { setGlass } from './core/levelGlass'
import { SmallThings } from './core/levelSmall'
import { isCoins, Streaks } from './core/levelStreak'
import { restBlends } from './core/levelRest'
import { homePose, project, toWorld } from './stage/camera'
import { panelPlan, type PanelPlan } from './stage/panels'
import { filmFlow, filmOptions, liveFlow, ScriptDriver, Stage, StillDriver, TURN_HALF, type Frame } from './stage/stage'
import { setTurnWait, WAIT_TAP_SECONDS } from './stage/turn'
import type { CameraPose, PageLogic, Shape, Tone } from './stage/types'
import { wallSeconds } from './ui/clock'
import { HOLE, type PanelBox } from './ui/hole'

export interface StillSpec { page: string; beat?: string; at?: number; scroll?: number; camera: string; tier: string; sheet?: string; panel?: number; interface?: boolean; touchOnly?: boolean; live?: string; marks?: 'live' }

export interface CursorState { x: number; y: number; heightPx: number; screenHeightPx: number; worldScale: number; acting: string; reaction: string | null; reactionAt: number; damage: string[]; arms: boolean; onPage: boolean; inBall: boolean; ballScreenPx: number; ballX: number; ballY: number }

export const pageUnits = config.film.units.map((u) => u.id)
export const unitOfPart = (name: string): string => register.parts.find((p) => p.name === name)?.unit ?? 'site'

const hd = formatById('hd')
const LIVE_MULTISAMPLES = 4

// The frame as its camera sees it: where the camera leaves a box of the page out, the shapes wholly inside it go and its well comes in their place.
const seenBy = (frame: Frame, pose: CameraPose): Frame => {
  const o = pose.omit
  if (!o) return frame
  const inside = (s: Shape): boolean => s.x >= o.x - 1 && s.x + s.w <= o.x + o.w + 1 && s.y >= o.y - 1 && s.y + s.h <= o.y + o.h + 1
  return { ...frame, list: [...frame.list.filter((s) => !inside(s)), o] }
}

export class App {
  engine!: Engine
  environment!: THREE.Texture
  format = formatById('hd')
  tier = 'draft'
  assets: AssetSet = 'web'
  diagnostic = 'beauty'
  private shown: { frame: Frame; page: PageLogic | null; pose: CameraPose } | null = null
  private lens = { focus: 0, aperture: 0 }
  private marks: ViewEvent[] = []
  private first = -1
  private level: QualityId | null = null
  private hidFine = false
  private small = new SmallThings()
  private streaks = new Streaks()
  readonly view = new PageView()
  readonly rig = new LightRig()
  readonly camera = new THREE.PerspectiveCamera()
  private films = new Map<string, Stage>()
  private gated = new Map<string, boolean>()
  private rests = new Map<string, Stage>()
  private counts = new Map<string, { triangles: number; drawCalls: number }>()
  private seen = new Set<string>()
  private pieces: { opening?: OpeningPiece; loop?: LoopPiece } = {}

  static layouts(): Record<string, LayoutNode> {
    const out: Record<string, LayoutNode> = {}
    for (const [id, make] of Object.entries(pages)) out[id] = make().layout
    return out
  }

  static check(): void {
    const layouts = App.layouts()
    const problems = [...configProblems(config, { approved: build.approved, eventCues, carryLength: true }), ...contentProblems(config, copy, narration, layouts)]
    for (const [id, make] of Object.entries(pages)) {
      const p = make()
      if (p.id !== id) problems.push(`pages: the page "${id}" calls itself "${p.id}"`)
      problems.push(...layoutProblems(p.layout, { width: p.width, height: p.height }))
    }
    if (problems.length) fail(problems)
  }

  // Called after every frame of the live site that is not the first page at rest: what the page on show and the pages after it are built from is fetched, and what a page left behind was built from is let go (`src/core/load.ts`).
  loadLater(): void {
    if (this.staged && this.code(null) && this.shown) showPage(liveFlow().map((e) => e.page), this.shown.frame.page, this.assets, this.shown.frame.turn !== 0)
  }

  // Whether the code a page starts with has arrived (null asks for every page). It is asked for when it has not: the live site starts without the code of a later page. `then` is what the caller wanted to do: the last one given runs once when that code is in, and a later call with a `then` takes its place.
  code(page: string | null, then?: () => void): boolean {
    const ids = page === null ? Object.keys(pages) : [page]
    if (then) this.asked = null
    if (ids.every(pagePrepared)) return true
    if (then) this.asked = { ids, then }
    preparePages(ids).then(() => {
      const a = this.asked
      if (!a || !a.ids.every(pagePrepared)) return
      this.asked = null
      a.then()
    }, () => undefined)
    return false
  }

  private asked: { ids: string[]; then: () => void } | null = null

  private staged = false

  readonly hole = new Hole()

  async start(canvas: HTMLCanvasElement, o: { format: string; assets: string; capture: boolean; stepped?: boolean; whole?: boolean; forceKind?: TargetKind }): Promise<void> {
    this.format = formatById(o.format)
    this.assets = assetSet(o.assets)
    const whole = o.capture || o.stepped === true || o.whole === true
    await Promise.all([...FONTS.map((name) => loadFont(name)), preparePages(whole ? undefined : [liveFlow()[0]!.page]), o.capture || o.stepped ? loadTable(this.assets) : Promise.resolve()])
    App.check()
    this.engine = new Engine(canvas, this.format.width, this.format.height, { preserve: o.capture, forceKind: o.forceKind, multisamples: o.capture ? 0 : LIVE_MULTISAMPLES })
    this.hole.live = !o.capture && !o.stepped
    if (o.capture) window.captionHole = holeApi(this.hole, (frames, panel) => this.filmMeets(frames, panel))
    this.engine.beforeSample = (shot, view) => {
      if (view !== 'beauty') return applyView(view, this.viewContext())
      this.hole.sample(this.engine, shot.scene, shot.camera)
      if (!this.hole.probing) return undefined
      shot.scene.visible = false
      return () => {
        shot.scene.visible = true
      }
    }
    this.staged = !o.capture && !o.stepped
    if (this.staged) {
      stageLoading(this.engine.renderer, wallSeconds)
      setTurnWait({ ready: pageReady, code: (page) => this.code(page), steps: Math.round(config.live.loadWaitSeconds * stepHz), every: Math.round(WAIT_TAP_SECONDS * stepHz) })
    }
    this.environment = studioEnvironment(this.engine.renderer)
    this.view.scene.environment = this.environment
    this.view.scene.environmentIntensity = look.envIntensity
    this.rig.key.name = 'key'
    this.rig.dome.name = 'dome'
    this.rig.addTo(this.view.scene)
  }

  setFormat(id: string): void {
    this.format = formatById(id)
    this.engine.setSize(this.format.width, this.format.height)
  }

  setDiagnostic(view: string): void {
    if (!isView(view)) throw new Error(`No diagnostic view called "${view}"`)
    this.diagnostic = view
  }

  // What a diagnostic view is given: the scene, and what the frame on show is made of.
  viewContext(): ViewContext {
    const page = this.shown?.page ?? null
    return {
      scene: this.view.scene, camera: this.camera, width: this.engine.width, height: this.engine.height, pose: this.shown?.pose ?? null,
      layout: page?.layout ?? null, list: this.shown?.frame.list ?? [], events: this.marks, lights: [this.rig.key, this.rig.dome],
      table: () => page?.tableState?.() ?? null, colliders: () => page?.colliders?.() ?? [],
    }
  }

  // The events of the frame at `time` and of the half second before it, for the `events` view. Age counts film frames: 0 is this frame.
  private mark(stage: Stage | null, time: number): void {
    this.marks = []
    if (!stage || this.diagnostic !== 'events') return
    const per = stepHz / config.film.fps
    const to = this.stepOf(time) + per
    const page = stage.frameAt(time).page
    if (stage.step < to) stage.advance(to - stage.step)
    this.marks = stage.eventsBetween(to - (EVENT_TRAIL + 1) * per, to).filter((e) => e.page === page).map((e) => ({ name: e.name, x: e.x, y: e.y, hitsCursor: e.hitsCursor, age: Math.max(0, Math.floor((to - 1 - e.step) / per)) }))
  }

  private unit(unit: string): void {
    if (!pageUnits.includes(unit)) throw new Error(`No page called "${unit}"`)
  }

  // A stage stepped on one side of the film's clock is never carried to the other.
  private gate(unit: string, on: boolean): void {
    if (this.gated.has(unit) && this.gated.get(unit) !== on) this.films.delete(unit)
    this.gated.set(unit, on)
  }

  film(unit: string): Stage {
    this.unit(unit)
    let s = this.films.get(unit)
    if (!s) {
      s = new Stage({ mode: 'film', flow: filmFlow(unit), pages, driver: new ScriptDriver(), film: filmOptions(unit) })
      this.films.set(unit, s)
    }
    return s
  }

  rest(unit: string): Stage {
    this.unit(unit)
    let s = this.rests.get(unit)
    if (!s) {
      const flow = [filmFlow(unit)[0]!]
      const start = pages[flow[0]!.page]!().start
      s = new Stage({ mode: 'live', flow, pages, driver: new StillDriver(start) })
      this.rests.set(unit, s)
    }
    return s
  }

  pageOf(unit: string): PageLogic {
    return this.rest(unit).page
  }

  // A still never shows a page in the middle of a turn: its moment moves to the nearest one with the page flat.
  momentOf(spec: { beat?: string; at?: number }): number {
    if (!spec.beat) return 0
    const b = filmUncut.beats.find((x) => x.id === spec.beat)
    if (!b) throw new Error(`No beat called "${spec.beat}"`)
    const t = Math.min(b.to - 1 / config.film.fps, b.from + (b.to - b.from) * (spec.at ?? 0))
    const turn = filmOptions(b.unit)
    const seconds = filmUncut.units.find((u) => u.id === b.unit)!.seconds
    return Math.min(turn.leave ? seconds - TURN_HALF - 1 / stepHz : seconds, Math.max(turn.arrive ? TURN_HALF : 0, t))
  }

  // A sheet: several moments of a part side by side, from the page that owns it or from the cursor's own sheets.
  sheet(spec: StillSpec): { frame: Frame; pose: CameraPose; page: PageLogic; size: { width: number; height: number }; panels: PanelPlan | null } | null {
    if (!spec.sheet) return null
    const page = this.pageOf(spec.page)
    const made = page.sheet?.(spec.sheet) ?? cursorSheet(spec.sheet, page)
    if (!made) return null
    const size = { width: made.width ?? page.width, height: made.height ?? page.height }
    const panels = made.panels && made.panels.length > 1 ? panelPlan(hd.width, made.panels.length, made.gutter ?? 0) : null
    const one = panels && spec.panel !== undefined ? made.panels![Math.max(0, Math.min(panels.count - 1, Math.floor(spec.panel)))]! : null
    const list = one?.list ?? made.list
    const cursors = one?.cursors ?? made.cursors
    const view = one?.view ?? made.view
    const frame: Frame = { list, cursor: cursors[0] ?? restPose(-400, -400, { onPage: false }), cursors, turn: 0, scroll: 0, page: `${page.id}:${spec.sheet}`, view }
    return { frame, pose: view, page, size, panels }
  }

  // How a sheet in panels is laid out in the current format, or null where the sheet is one picture.
  sheetPanels(spec: StillSpec): PanelPlan | null {
    const plan = this.sheet(spec)?.panels
    return plan ? panelPlan(this.format.width, plan.count, plan.gutter * (this.format.width / hd.width)) : null
  }

  // The frame a still shows, and the camera it is seen from.
  still(spec: StillSpec): { frame: Frame; pose: CameraPose; page: PageLogic; size?: { width: number; height: number } } {
    const sheet = this.sheet(spec)
    if (sheet) return sheet
    if (spec.beat) this.gate(spec.page, false)
    const stage = spec.beat ? this.film(spec.page) : this.rest(spec.page)
    const time = this.momentOf(spec)
    const page = stage.page
    const made = stage.frameAt(time)
    const open: Record<string, Tone> = { 'continue-cap': 'accent', 'continue-label': 'inkLight' }
    const at: Frame = spec.sheet === 'page-look' ? { ...made, list: made.list.map((x) => (open[x.id] ? { ...x, tone: open[x.id] } : x)) } : made
    const down = !spec.beat && spec.scroll && spec.camera === 'home' ? spec.scroll * Math.max(0, page.height - hd.height) : 0
    const lower = (c: CursorPose): CursorPose => ({ ...c, y: c.y + down })
    const frame: Frame = down ? { ...at, cursor: lower(at.cursor), cursors: at.cursors?.map(lower) } : at
    const pose = this.poseFor(spec.camera, page, frame, time, spec.scroll)
    return { frame: seenBy(frame, pose), page, pose }
  }

  poseFor(name: string, page: PageLogic, frame: Frame, time: number, scroll?: number): CameraPose {
    const cameras = config.cameras as Record<string, { fovDeg?: number; like?: string }>
    if (name !== 'film' && !cameras[name]) throw new Error(`No camera called "${name}"`)
    if (scroll !== undefined && (name === 'home' || name === 'film')) return homePose(scroll * Math.max(0, page.height - 1080))
    if (name === 'home') return frame.view ?? homePose(frame.scroll)
    return page.camera(name, time) ?? frame.view ?? homePose(frame.scroll)
  }

  setCamera(pose: CameraPose, width = this.format.width, height = this.format.height): THREE.PerspectiveCamera {
    const c = this.camera
    const d = Math.hypot(pose.eye[0] - pose.target[0], pose.eye[1] - pose.target[1], pose.eye[2] - pose.target[2])
    c.fov = pose.fov
    c.aspect = width / height
    c.near = Math.max(4, d - 1500)
    c.far = d + 3000
    this.lens.focus = pose.focus ?? d
    this.lens.aperture = pose.aperture ?? 0
    c.position.set(...pose.eye)
    c.up.set(...(pose.up ?? [0, 1, 0]))
    c.lookAt(...pose.target)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    return c
  }

  private readonly behind = new THREE.Color()

  put(frame: Frame, page: { width: number; height: number }, pose: CameraPose, size?: { width: number; height: number }): void {
    this.view.apply(frame, size ?? { width: page.width, height: page.height })
    this.fine()
    if (this.engine.levelPlan) this.streaks.apply(this.view.scene, config.film.shutterDegrees / 360, isCoins)
    else this.streaks.release()
    this.small.apply(this.view.scene, this.engine.levelPlan?.particles ?? 1, config.seed)
    this.engine.blendsRest = restBlends(frame.page)
    this.shown = { frame, page: 'layout' in page ? (page as PageLogic) : null, pose }
    const cy = pose.target[1]
    this.view.focus = -cy
    this.rig.setBounds(this.view.bounds())
    this.rig.setEmitters(this.view.emitters())
    const website = websiteLevel(frame.list)
    this.rig.level = website
    this.view.scene.environmentIntensity = look.envIntensity * website
    this.engine.renderer.setClearColor(this.behind.setRGB(...look.background).multiplyScalar(0.12 + 0.88 * website), 1)
    for (const s of this.view.standIns()) this.seen.add(s)
  }

  setLevel(level: QualityId | null): void {
    this.level = level
    this.rig.setLevel(level)
    this.engine.setLevel(level)
    setGlass(this.engine.levelPlan?.glass ?? null)
  }

  private fine(): void {
    const hide = this.level === 'low'
    if (!hide && !this.hidFine) return
    this.view.scene.traverse((o) => {
      if (!o.userData.fine) return
      if (hide) {
        if (o.visible) {
          o.visible = false
          o.userData.fineHidden = true
        }
      } else if (o.userData.fineHidden) {
        o.visible = true
        o.userData.fineHidden = false
      }
    })
    this.hidFine = hide
  }

  shot(pose?: (shutter: number) => void): Shot {
    return { scene: this.view.scene, camera: this.camera, rig: this.rig, pose, lens: this.level === 'low' ? null : this.lens, list: this.shown?.frame.list }
  }

  private note(unit: string): void {
    this.counts.set(unit, { ...this.engine.lastCounts })
  }

  async renderStill(spec: StillSpec): Promise<void> {
    setLiveMarks(spec.marks === 'live')
    try {
      await this.drawStill(spec)
    } finally {
      setLiveMarks(false)
    }
  }

  private async drawStill(spec: StillSpec): Promise<void> {
    const { frame, pose, page, size } = this.still(spec)
    const entry = spec.sheet ? (config.sheets as { id: string; width?: number; height?: number }[]).find((s) => s.id === spec.sheet) : undefined
    const k = this.format.width / hd.width
    const panel = spec.panel !== undefined ? this.sheetPanels(spec) : null
    const width = panel ? panel.width : entry?.width ? Math.round(entry.width * k) : this.format.width
    const height = entry?.height ? Math.round(entry.height * k) : this.format.height
    this.engine.setSize(width, height)
    this.mark(spec.beat && !spec.sheet ? this.film(spec.page) : null, this.momentOf(spec))
    this.setLevel((spec.live as QualityId | undefined) ?? null)
    this.put(frame, page, pose, size)
    this.setCamera(pose, width, height)
    this.tier = spec.tier
    await this.engine.picture(this.shot(), { samples: spec.live ? 1 : tierSamples(spec.tier), frame: 0, diagnostic: this.diagnostic })
    this.note(spec.page)
  }

  filmMoment(frameIndex: number): { unit: string; time: number } {
    return this.filmMomentAt(frameIndex / config.film.fps)
  }

  filmMomentAt(t: number): { unit: string; time: number } {
    let start = 0
    for (const u of config.film.units) {
      if (t < start + u.seconds - 1e-9) return { unit: u.id, time: FIGHT_LONG && u.id === FIGHT_UNIT ? this.foughtTime(u.id, t - start) : pageSeconds(u.id, t - start) }
      start += u.seconds
    }
    const last = config.film.units[config.film.units.length - 1]!
    return { unit: last.id, time: last.seconds }
  }

  // The time of the boss's page for a time of its unit as the film plays it, where the fight runs at the length of its score (src/film/fight.ts).
  private foughtTime(unit: string, played: number): number {
    const first = Math.round(unitStart(unit) * config.film.fps)
    return (fileFilm(first + played * config.film.fps) - first) / config.film.fps
  }

  useCheckpoint(unit: string, saved: unknown): void {
    this.film(unit).restore(saved)
  }

  filmFrame(unit: string, time: number): { frame: Frame; pose: CameraPose; page: PageLogic } {
    const stage = this.film(unit)
    if (this.first >= 0) {
      stage.seek(this.first)
      stage.page.frameStart?.()
      this.first = -1
    }
    const frame = stage.frameAt(time, FIGHT_LONG && unit === FIGHT_UNIT ? playedFrameNow() ?? undefined : undefined)
    const page = stage.page
    const pose = this.poseFor('film', page, frame, stage.pageTimeAt(time))
    return { frame: seenBy(frame, pose), page, pose }
  }

  // A frame of a scene that is a page of its own: a plain function of the scene's frame, so no stage is stepped. The film's clocks stay unset, as they
  // are outside the drawing of a frame of the film: nothing of the old film answers while a scene is drawn.
  private async renderSceneFrame(scene: Scene, n: number, unit: string, frame: number, tier: string): Promise<void> {
    const open = config.film.shutterDegrees / 360
    this.tier = tier
    this.setLevel(null)
    this.engine.setSize(this.format.width, this.format.height)
    roomLightApply()
    this.marks = []
    const pose = (s: number) => {
      const f = scene.frameAt(n + s * open)
      this.put(seenBy(f.frame, f.pose), scene, f.pose)
      this.setCamera(f.pose)
    }
    pose(0)
    await this.engine.picture(this.shot(pose), { samples: tierSamples(tier), frame: frame + 1, diagnostic: this.diagnostic })
    this.note(unit)
  }

  private setSource(played: number): void {
    setFilmFrame(sourceFrame(played, true))
  }

  async renderFilmFrame(frame: number, tier: string): Promise<void> {
    // A scene that is a page of its own draws its own frame (src/film/scenes.ts). Every other frame is the film's own, asked for by its own number.
    const scene = sceneAt(frame)
    if (scene) return this.renderSceneFrame(scene.scene, scene.n, scene.unit, frame, tier)
    const played = innerOf(frame)
    const { unit, time } = this.filmMoment(played)
    const frameIndex = sourceFrame(played, true)
    const open = config.film.shutterDegrees / 360 / config.film.fps
    this.tier = tier
    this.setLevel(null)
    this.engine.setSize(this.format.width, this.format.height)
    setFilmFrame(frameIndex)
    setPlayedFrame(played, ownFrame(played))
    this.gate(unit, true)
    const sharp = arrowSample(frameIndex)
    let own: Pick<Frame, 'cursor' | 'cursors'> | null = null
    const at = (s: number) => {
      if (FIGHT_LONG) this.setSource(played + s * open * config.film.fps)
      else setFilmFrame(frameIndex + s * open * config.film.fps)
      setPlayedFrame(played + s * open * config.film.fps, ownFrame(played + s * open * config.film.fps))
      roomLightApply()
      return this.filmFrame(unit, FIGHT_LONG ? this.filmMomentAt((played + s * open * config.film.fps) / config.film.fps).time : time + s * open)
    }
    const pose = (s: number) => {
      const f = at(s)
      if (sharp && !own) own = { cursor: f.frame.cursor, cursors: f.frame.cursors }
      this.put(own ? { ...f.frame, ...own } : f.frame, f.page, f.pose)
      this.setCamera(f.pose)
    }
    this.mark(this.film(unit), time)
    const close = FIGHT_LONG ? this.filmMomentAt((played + open * config.film.fps) / config.film.fps).time : time + open
    const scrolls = SCROLL_SAMPLES > tierSamples(tier) && this.film(unit).frameAt(time).scroll !== this.film(unit).frameAt(close).scroll
    const count = scrolls ? SCROLL_SAMPLES : tierSamples(tier)
    this.first = time
    if (sharp === 'last') {
      let f = at(0)
      for (const s of samples(count)) f = at(s.shutter)
      own = { cursor: f.frame.cursor, cursors: f.frame.cursors }
    }
    pose(0)
    await this.engine.picture(this.shot(pose), { samples: count, frame: ownFrame(played) + 1, diagnostic: this.diagnostic })
    setFilmFrame(null)
    setPlayedFrame(null)
    roomLightApply()
    this.note(unit)
  }

  // The frames of the film on which the arrow's box is at a caption's panel, given in pixels of the 1920 by 1080 page: everything is put where each frame has it
  // and nothing is drawn, on a small target.
  async filmMeets(frames: number[], panel: PanelBox): Promise<number[]> {
    const open = config.film.shutterDegrees / 360 / config.film.fps
    const was = this.hole.film
    const met: number[] = []
    this.setLevel(null)
    this.engine.setSize(HOLE.probe.width, HOLE.probe.height)
    this.hole.film = panel
    this.hole.probing = true
    try {
      for (const frameIndex of frames) {
        const { unit, time } = this.filmMoment(frameIndex)
        this.setSource(frameIndex)
        setPlayedFrame(frameIndex, ownFrame(frameIndex))
        this.gate(unit, true)
        const pose = (s: number) => {
          setFilmFrame(FIGHT_LONG ? sourceFrame(frameIndex + s * open * config.film.fps, true) : sourceFrame(frameIndex, true) + s * open * config.film.fps)
          setPlayedFrame(frameIndex + s * open * config.film.fps, ownFrame(frameIndex + s * open * config.film.fps))
          const f = this.filmFrame(unit, FIGHT_LONG ? this.filmMomentAt((frameIndex + s * open * config.film.fps) / config.film.fps).time : time + s * open)
          this.put(f.frame, f.page, f.pose)
          this.setCamera(f.pose)
        }
        this.mark(this.film(unit), time)
        this.first = time
        pose(0)
        this.hole.probed = false
        await this.engine.picture(this.shot(pose), { samples: HOLE.probe.samples, frame: ownFrame(frameIndex) + 1, diagnostic: 'beauty' })
        setFilmFrame(null)
        setPlayedFrame(null)
        if (this.hole.probed) met.push(frameIndex)
      }
    } finally {
      this.hole.probing = false
      this.hole.film = was
      this.engine.setSize(this.format.width, this.format.height)
    }
    return met
  }

  opening(): OpeningPiece {
    return (this.pieces.opening ??= makeOpening())
  }

  loop(): LoopPiece {
    return (this.pieces.loop ??= makeLoop())
  }

  // One frame of a piece that is not a page of the film: the opening of film A, the card loop.
  // The shutter is open over the same part of a frame as in the film.
  async renderPiece(piece: FilmPiece, index: number, tier: string, seed: number): Promise<void> {
    const open = config.film.shutterDegrees / 360
    this.tier = tier
    this.setLevel(null)
    this.engine.setSize(this.format.width, this.format.height)
    const pose = (s: number) => {
      const i = index + s * open
      const view = piece.pose(i)
      this.put(piece.frame(i), piece.size, view, piece.size)
      this.setCamera(view)
    }
    this.mark(null, 0)
    pose(0)
    await this.engine.picture(this.shot(pose), { samples: tierSamples(tier), frame: seed, diagnostic: this.diagnostic })
  }

  cursorState(c: CursorPose, pose: CameraPose): CursorState {
    const p = project(pose, toWorld(c.x, c.y, c.z), hd.width, hd.height)
    const heightPx = config.cursor.heightPxAt1080 * c.scale
    // Sealed in the ball, the character is the ball: its middle stands half a ball above the place the cursor has.
    const ball = c.inBall ? project(pose, toWorld(c.x, c.y, c.z + config.table.ballPx / 2), hd.width, hd.height) : null
    return {
      x: p.x, y: p.y, heightPx, screenHeightPx: heightPx * p.pxPerUnit, worldScale: c.scale, acting: c.acting, reaction: c.reaction, reactionAt: c.reactionAt, damage: [...c.damage], arms: c.arms, onPage: c.onPage, inBall: c.inBall,
      ballScreenPx: ball ? config.table.ballPx * ball.pxPerUnit : 0, ballX: ball ? ball.x : 0, ballY: ball ? ball.y : 0
    }
  }

  eventPlace(pose: CameraPose, x: number, y: number): { x: number; y: number } {
    const p = project(pose, toWorld(x, y, 0), hd.width, hd.height)
    return { x: p.x, y: p.y }
  }

  countsOf(unit: string): { triangles: number; drawCalls: number } {
    return this.counts.get(unit) ?? { triangles: 0, drawCalls: 0 }
  }

  standIns(): { name: string; unit: string }[] {
    return [...this.seen].sort().map((name) => ({ name, unit: unitOfPart(name) }))
  }

  pagesOf(unit: string): string[] {
    this.unit(unit)
    return unitPages[unit]!
  }

  stepOf(time: number): number {
    return Math.floor(time * stepHz + 1e-7)
  }

  unitStart(unit: string): number {
    return filmStart(unit)
  }
}
