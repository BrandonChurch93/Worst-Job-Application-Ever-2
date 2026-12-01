import * as THREE from 'three'
import { arenaPart, shake } from '../../../arena'
import { barDrop } from '../../../arena/change'
import { ARENA } from '../../../arena/layout'
import { beamLight, finishPart, finishState } from '../../../boss/finish/index'
import { fightFadeNow, fightLowNow } from '../../../boss/finish/camera'
import { filmFrameNow, sceneSecondsOf } from '../../../boss/film/cues'
import { fixToScreen, lensAt, lightWord } from '../../../boss/film/screen'
import { type as typePart } from '../../../shell/real/type'
import { makeBoss, type BossLook } from '../../../boss/look1'
import { buildModel } from '../../../boss/look1/model'
import { fxPictures } from '../../../boss/look1/fx'
import { again, alone, stepsOf, type SlicedMaker, type Steps } from '../../../boss/slices'
import { wallSeconds } from '../../../ui/clock'
import { barNow, finishNow, liveNow, seatView, viewNow } from '../../../boss/viewof'
import type { PageReal, PartMaker, RealContext } from '../../../real/types'
import { SCREEN_H } from '../../../shell/parts'
import type { Shape } from '../../../stage/types'
import { verifyCard } from './verify-card'
import { healthBar } from './health-bar'
import { bossWeapons, weaponsOnce } from './boss-weapons'
import { lit } from './rise'
import { warmUp } from './warm'
import { bossBody } from '../../../boss/real/body'
import { bossTransform } from '../../../boss/real/transform'

const bossLook: SlicedMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? 'boss-look1' : ''),
  make(): THREE.Object3D {
    const look = makeBoss()
    look.object.userData.look = look
    look.object.visible = false
    return look.object
  },
  // The shapes of his body are kept once made, so they are made first, a few a frame, on a body that is thrown away, and the pictures of his smoke after them; he is then made as ever from what is kept.
  *steps(): Steps<THREE.Object3D> {
    yield* again(() => { buildModel() })
    yield* again(fxPictures)
    yield* alone()
    return bossLook.make(null as never, null as never)
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    seatView(s)
    const view = viewNow()
    o.visible = view !== null
    if (o.visible && view) (o.userData.look as BossLook).pose(view, 1 / 60, ctx.light)
  },
  drop(o: THREE.Object3D): void {
    ;(o.userData.look as BossLook | undefined)?.dispose()
  }
}

// The ground's knocks (the crack, the split, each lock, the bar's landing, each blast) move the arena and the boss, never the arrow, the caption or the bar's words.
const shaken = (inner: SlicedMaker): SlicedMaker => ({
  key: (s: Shape, ctx: RealContext): string | null => inner.key(s, ctx),
  make(s: Shape, ctx: RealContext): THREE.Object3D {
    const group = new THREE.Group()
    const o = inner.make(s, ctx)
    group.add(o)
    group.userData.inner = o
    return group
  },
  *steps(s: Shape, ctx: RealContext): Steps<THREE.Object3D> {
    const group = new THREE.Group()
    const o = yield* stepsOf(inner, s, ctx)
    group.add(o)
    group.userData.inner = o
    return group
  },
  pose(group: THREE.Object3D, s: Shape, ctx: RealContext): void {
    seatView(s)
    inner.pose?.(group.userData.inner as THREE.Object3D, s, ctx)
    const view = viewNow()
    const f = filmFrameNow()
    const k = view ? shake(view.time - (f === null ? 0 : sceneSecondsOf(f) - sceneSecondsOf(Math.floor(f))), view.breaks.map((b) => b.at)) : { x: 0, y: 0, roll: 0 }
    group.position.set(k.x, -k.y, 0)
    group.rotation.z = -k.roll
  },
  drop(group: THREE.Object3D): void {
    inner.drop?.(group.userData.inner as THREE.Object3D)
  }
})

// The health bar after the kill: the arena has posed it where it stands; from `boss-gone` it is put where its own drop had it, run backwards, and at the end it is taken out.
const barLeaves = (inner: SlicedMaker): SlicedMaker => ({
  ...inner,
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    inner.pose?.(o, s, ctx)
    const k = barNow()
    const bar = k > 0 ? o.getObjectByName('arena-bar') : undefined
    if (!bar) return
    bar.position.z = barDrop(ARENA.barLands - k * (ARENA.barLands - ARENA.barAt)).lift
    if (k >= 1) bar.visible = false
  }
})

const barFixed = (inner: SlicedMaker): SlicedMaker => ({
  ...inner,
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    inner.pose?.(o, s, ctx)
    fixToScreen(o.getObjectByName('arena-bar'), lensAt(s.v), o)
  }
})

export const real: PageReal = { parts: { 'verify-card': verifyCard, 'health-bar': healthBar, 'boss-weapons': bossWeapons, 'boss-body': bossBody, 'boss-transform': bossTransform, 'boss-arena': shaken(arenaPart(viewNow, { beam: () => { const i = finishNow(); return i ? beamLight(finishState(i)) : null }, upright: () => Math.max(finishNow()?.low ?? 0, fightLowNow()), shade: () => Math.max(finishNow()?.low ?? 0, fightLowNow()), fade: () => finishNow()?.fade ?? fightFadeNow() })), 'boss-look1': shaken(bossLook), 'boss-finish': finishPart(finishNow) } }
real.parts['boss-finish'] = lit(real.parts['boss-finish']!)
real.parts['boss-arena'] = barLeaves(real.parts['boss-arena']!)
real.parts['boss-arena'] = barFixed(real.parts['boss-arena']!)
real.parts['bar-word'] = { ...typePart, pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void { typePart.pose?.(o, s, ctx); fixToScreen(o, lensAt(s.v)); lightWord(o, lensAt(s.v)) } }
const whole = (id: string, part: string): Shape => ({ id, part, kind: 'anchor', x: 0, y: 0, w: 1920, h: SCREEN_H, z0: 0, z1: 0, tone: 'dark' })
// The live site makes the things of the warm-up in parts, by the wall clock; the film makes each in one go. No picture depends on which.
export const warm = warmUp(() => (liveNow() ? wallSeconds() : null))
real.parts['boss-arena'] = warm.part(real.parts['boss-arena']!, whole('arena', 'boss-arena'), weaponsOnce)
real.parts['boss-look1'] = warm.part(real.parts['boss-look1']!, whole('boss-look', 'boss-look1'))
real.parts['boss-finish'] = warm.part(real.parts['boss-finish']!, whole('finish-figure', 'boss-finish'))
real.parts['verify-card'] = warm.seat(real.parts['verify-card']!)
