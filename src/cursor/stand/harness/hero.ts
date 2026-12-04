// His body alone on the arena, driven from a state, seen from any side. Used by pipeline/change002/hero-stills.mjs; not part of the site.
import * as THREE from 'three'
import { App } from '../../../app'
import { ARENA, arenaPart } from '../../../arena'
import type { BossView, ViewCorner } from '../../../boss/view'
import type { PartMaker } from '../../../real/types'
import { real } from '../../../real/index'
import type { Frame } from '../../../stage/stage'
import type { CameraPose, Shape } from '../../../stage/types'
import { restPose } from '../../body'
import { makeStand, type Stand } from '../figure'
import { POSES, toPage, type StandPose } from '../rig'
import { driveHero, plainArrow, type HeroState } from '../state'
import { heroFinish } from '../../fight/finish'
import { heroHush } from '../../fight/hush'
import { beat } from '../../fight/plain'

export interface HeroAsk {
  state: HeroState
  time?: number
  // The lens: `off` radians off the line of the fight (the page's x), from the near side of the page or the far side, `el` radians above level, `far` px from the middle of his body, looking at it.
  cam: { off: number; side: 'near' | 'far'; el?: number; far?: number; fov?: number; high?: number }
  arena?: boolean
  samples?: number
}

const canvas = document.getElementById('stage') as HTMLCanvasElement
const app = new App()
let view: BossView | null = null
let ask: HeroAsk | null = null

function room(): BossView {
  const corners = ARENA.corners.map((c, i) => ({ id: i as 0 | 1 | 2 | 3, x: c.x, y: c.y, aim: Math.atan2(540 - c.y, 960 - c.x), tell: 0, firedAt: null })) as [ViewCorner, ViewCorner, ViewCorner, ViewCorner]
  const gun = { aim: 0, tell: 0, firedAt: null }
  return {
    time: 40,
    phase: 'beaten',
    boss: {
      x: 960, y: 650, vx: 0, vy: 0, heading: Math.PI / 2, walked: 0, form: 1, turret: 1, locked: true, health: 0, stage: 2,
      shield: { glancedAt: null, half: 0.6 }, guns: [gun, { ...gun }], big: null, weak: null, healedAt: null, hitAt: null, beaten: 1, gone: 1
    },
    bullets: [], darts: [], hits: [], corners, arrow: { x: 0, y: 0, flat: 0, flatAt: null }, breaks: [], finish: null
  }
}

const hero: PartMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? 'hero-state' : ''),
  make(): THREE.Object3D {
    const stand = makeStand()
    const group = new THREE.Group()
    group.add(stand.object)
    group.userData.stand = stand
    return group
  },
  pose(o: THREE.Object3D): void {
    if (ask) driveHero(o.userData.stand as Stand, ask.state, ask.time ?? 0)
  },
  drop(o: THREE.Object3D): void {
    ;(o.userData.stand as Stand | undefined)?.dispose()
  }
}

async function boot(): Promise<void> {
  await app.start(canvas, { format: 'hd', assets: 'web', capture: true })
  const parts = real.parts as Record<string, PartMaker | null>
  parts['boss-arena'] = arenaPart(() => view)
  parts['hero-state'] = hero
}

function camera(a: HeroAsk): CameraPose {
  const p = a.state.pose
  const m = toPage(p, p.hip[0], p.hip[1] + (a.cam.high ?? 12), 0)
  const far = a.cam.far ?? 1000
  const ce = Math.cos(a.cam.el ?? 0)
  const way = a.cam.side === 'near' ? -1 : 1
  return {
    eye: [m.x - 960 - Math.cos(a.cam.off) * ce * far, 540 - m.y + way * Math.sin(a.cam.off) * ce * far, m.z + Math.sin(a.cam.el ?? 0) * far],
    target: [m.x - 960, 540 - m.y, m.z], fov: a.cam.fov ?? 20, up: [0, 0, 1]
  }
}

async function draw(a: HeroAsk): Promise<{ ms: number }> {
  ask = a
  view = a.arena === false ? null : room()
  const list: Shape[] = []
  const anchor = (id: string, part: string): Shape => ({ id, part, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark' })
  if (view) list.push(anchor('arena', 'boss-arena'))
  list.push(anchor('hero', 'hero-state'))
  const frame: Frame = { list, cursor: restPose(0, 0, { onPage: false }), turn: 0, scroll: 0, page: 'step4', view: null, time: a.time ?? 0 }
  const pose = camera(a)
  app.setLevel(null)
  app.put(frame, { width: 1920, height: 1080 }, pose)
  app.setCamera(pose)
  const t0 = performance.now()
  await app.engine.picture(app.shot(), { samples: a.samples ?? 8, frame: 0, diagnostic: 'beauty' })
  app.engine.renderer.getContext().finish()
  return { ms: performance.now() - t0 }
}

async function png(): Promise<string> {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  const bytes = new Uint8Array(await blob!.arrayBuffer())
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

const UP = Math.PI / 2 - 0.698
const upright = (p: StandPose, x: number, y: number, ground: number, scale: number): StandPose => ({ ...p, x, y, ground, rise: 1, tip: UP, scale })
const worn = (pose: StandPose): HeroState => ({ pose: { ...pose, scale: 1.5, wear: 3, edge: 1 }, fist: 0, edge: 1 })
const named = {
  finish: (bar: number, bt: number): HeroState => worn(heroFinish(beat(bar, bt))),
  hush: (bar: number, bt: number): HeroState => worn(heroHush(beat(bar, bt))),
  standing: (x: number, y: number, scale = 1.5): HeroState => ({ pose: upright(POSES.ready, x, y, 0, scale), fist: 0, edge: 0 }),
  plain: (x: number, y: number, ground = 30, scale = 1.5): HeroState => ({ pose: upright(plainArrow(0, 0).pose, x, y, ground, scale), fist: 0, edge: 0 })
}

declare global { interface Window { heroHarness: { ready: Promise<void>; draw: typeof draw; png: typeof png; named: typeof named; failed?: string } } }
const ready = boot()
window.heroHarness = { ready, draw, png, named }
ready.catch((e) => { window.heroHarness.failed = String(e instanceof Error ? e.stack : e) })
