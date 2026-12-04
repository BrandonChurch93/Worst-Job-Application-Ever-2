import * as THREE from 'three'
import { config } from '../config'
import type { Emitter, RealContext } from '../real/types'
import { actingLook } from './act/acting'
import { makeArms, type Arms } from './act/arms'
import { damageLook } from './act/damage'
import { GOLD, makeGold, type Gold } from './act/gold'
import { makeTrail, type Trail } from './act/trail'
import { SCENE, filmFrameNow } from '../boss/film/cues'
import { typingNow } from './film/typing'
import { makeTape, type Tape } from './act/tape'
import type { CursorPose } from './body'
import { SHOULDERS, UNIT, type BodyModel, type EffectsModel } from './contract'
import { middleOf } from './fit'
import { lookOf } from './look'
import { makeBody } from './model/body'
import { drawnStretch } from './model/deform'
import { makeEffects } from './model/effects'

// The cursor's five parts, each with the maker its file exports. All five are made: a part without one stops the build of the cursor.
const makers = { 'cursor-body': makeBody, 'cursor-effects': makeEffects, 'cursor-acting': actingLook, 'cursor-damage': damageLook, 'cursor-arms': makeArms }
export const cursorUnmade = (): string[] => Object.entries(makers).filter(([, make]) => make === null).map(([part]) => part)
const made = <T>(part: keyof typeof makers, make: (() => T) | null): T => {
  if (!make) throw new Error(`The cursor's part "${part}" has no maker`)
  return make()
}

const half = config.table.ballPx / 2
const UP = new THREE.Vector3(0, 0, 1)
// A closed hand rides this far above where it holds, so that the fingers lie on what is held and not inside it.
const HOLD = 1
// An arm is rooted this share of the way in from the shoulder, so that it leaves from under the edge and never from beside it.
const ROOT = 0.2
// Two closed hands hold a sheet by its two side edges. Each stands `out` outside its edge, so that the palm is beside the sheet and the thumb on it. They are not level: one reaches `reach` further down its edge than the other, and it is the hand that is higher up the page, where a tilted sheet has the longer edge left. `tilt` is how fast the reach goes from one hand to the other as the sheet turns, `down` what each has when the sheet is square.
// After the sheet is lost, in shares of the time the body gives the arms (`ARM.shed`): the hands fall in `fall`, hang until `hold`, and are back in the body at 1. `under` is where each hangs, in the outline's units: under the body, below its own shoulder. The hose is `short` shorter by then, so no loop of it stands out beside the body.
const SHED = { fall: 0.3, hold: 0.62, under: [[1.5, 15.6], [7.3, 15.6]], low: 1, short: 0.55 }
const EDGE = { out: 6.5, down: [4, 0], reach: 10, tilt: 2, least: 12 }

// One cursor made of its parts: the body, its effects and its arms, posed from what the cursor is doing.
export class CursorView {
  readonly root = new THREE.Group()
  private at = new THREE.Group()
  private body: BodyModel = made('cursor-body', makeBody)
  private effects: EffectsModel = made('cursor-effects', makeEffects)
  private arms: Arms = made('cursor-arms', makeArms)
  private tape: Tape = makeTape()
  private gold: Gold | null = null
  private trail: Trail | null = null
  private shadeless = false
  private kept: [number, number, number, number] = [-1, 0, 0, 0]
  private from: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()]
  private to: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()]
  private lit: Emitter[] = []
  private spot = new THREE.Vector3()
  private hang = new THREE.Vector3()

  constructor() {
    this.root.matrixAutoUpdate = false
    this.root.add(this.at)
    this.at.add(this.body.root)
    this.at.add(this.effects.root)
    this.at.add(this.tape.root)
    this.root.add(this.arms.root)
  }

  apply(c: CursorPose, ctx: RealContext): void {
    const look = lookOf(c, ctx.time)
    const turn = -c.lean - c.spin
    // What holds the cursor stands still in the room while a page turns. A cursor that rides its page undoes that, and so lies in the slab's plane.
    const stand = c.rides ? this.root.parent : null
    if (stand) this.root.matrix.copy(stand.matrix).invert()
    else this.root.matrix.identity()
    this.root.matrixWorldNeedsUpdate = true
    // The room's lights stay with a slab that comes in tilted toward the viewer. A cursor that stands in the room over it has them brought round by the slab's turn, so its face does not go grey under lights that have left it.
    const room = c.over ? this.root.parent : null
    if (room && room.matrix.elements[6]! > 0) this.body.lit?.setFromMatrix4(room.matrix)
    else this.body.lit?.identity()
    this.at.quaternion.identity()
    // The body is shaped first: where a sealed body stands comes from its outline as it is drawn.
    this.body.root.rotation.set(0, 0, turn)
    this.body.apply(look.body)
    if (c.inBall && c.centred) {
      // The middle of the body as it is drawn stands on the ball's middle, whatever its lean, its turn, its length and its acting.
      const drawn = this.body.middle?.()
      if (drawn) this.at.position.set(-drawn.x, -drawn.y, 0)
      else {
        const m = middleOf(drawnStretch(look.body.stretch, look.body.melt))
        this.at.position.set(-m.x * UNIT, m.y * UNIT, 0)
      }
      this.at.position.multiplyScalar(c.scale).applyAxisAngle(UP, turn)
      if (c.face) {
        this.spot.set(c.face.x, c.face.y, c.face.z).normalize()
        this.at.quaternion.setFromUnitVectors(UP, this.spot)
        this.at.position.applyQuaternion(this.at.quaternion).addScaledVector(this.spot, -c.face.back)
      }
      this.at.position.x += c.x - 960
      this.at.position.y += 540 - c.y
      this.at.position.z += c.z + half + 1
    } else if (c.inBall && c.face) {
      this.spot.set(c.face.x, c.face.y, c.face.z).normalize()
      this.at.quaternion.setFromUnitVectors(UP, this.spot)
      this.at.position.set(-4.2 * UNIT, 9.5 * UNIT, 0).applyAxisAngle(UP, -c.spin).applyQuaternion(this.at.quaternion).addScaledVector(this.spot, -c.face.back)
      this.at.position.x += c.x - 960
      this.at.position.y += 540 - c.y
      this.at.position.z += c.z + half + 1
    } else if (c.inBall) this.at.position.set(c.x - 960 - 4.2 * UNIT, 540 - c.y + 9.5 * UNIT, c.z + half + 1)
    else this.at.position.set(c.x - 960, 540 - c.y, c.z)
    // Through the film's typing part it is in one place on a frame, as a pointer on a screen is: where the shutter opens, kept while it stays open.
    const frame = filmFrameNow()
    if (frame !== null && typingNow()) {
      if (frame === Math.floor(frame)) this.kept = [frame, this.at.position.x, this.at.position.y, this.at.position.z]
      else if (this.kept[0] === Math.floor(frame)) this.at.position.set(this.kept[1], this.kept[2], this.kept[3])
    }
    this.at.scale.setScalar(c.scale)
    this.effects.apply(look.effects, this.body, turn)
    if (c.pain && !this.gold) {
      this.gold = makeGold()
      this.at.add(this.gold.root)
      this.trail = makeTrail()
      this.root.add(this.trail.root)
    }
    if (this.trail) {
      if (c.pain) this.trail.apply(c.pain.t, SCENE.first + c.pain.t * SCENE.fps)
      else this.trail.root.visible = false
    }
    this.gold?.apply(c, turn)
    const lit = c.pain !== undefined && c.pain.gold > GOLD.shadeless
    if (lit !== this.shadeless) {
      this.shadeless = lit
      this.body.root.traverse((o) => { o.castShadow = !lit })
    }
    const mended = c.wounds.find((w) => w.kind === 'reassembled')
    this.tape.root.rotation.set(0, 0, turn)
    this.tape.apply(mended ? mended.at : 0, this.body, c.strips ? Math.max(0, ...c.strips.map((p) => p.z)) : 0)
    if (this.body.emit) {
      this.root.updateMatrixWorld(true)
      this.lit.length = 0
      this.body.emit(this.lit)
      for (const e of this.lit) {
        this.body.root.localToWorld(this.spot.set(e.x, e.y, e.z))
        ctx.light({ ...e, x: this.spot.x + 960, y: 540 - this.spot.y, z: this.spot.z })
      }
    }
    const hands = c.arms ? c.hands : null
    this.arms.root.visible = hands !== null
    if (!hands) return
    this.root.updateMatrixWorld(true)
    const grown = Math.max(0, c.sprout)
    const gone = Math.min(1, Math.max(0, (c.shed - SHED.hold) / (1 - SHED.hold)))
    const back = gone * gone * (3 - 2 * gone)
    for (let i = 0; i < 2; i++) {
      const s = SHOULDERS[i]!
      const from = this.from[i]!
      const to = this.to[i]!
      const o = SHOULDERS[1 - i]!
      this.body.root.localToWorld(this.body.anchor(s[0] + (o[0] - s[0]) * ROOT, s[1], from))
      this.root.worldToLocal(from)
      const h = hands[i]!
      to.set(h.x - 960, 540 - h.y, h.z + HOLD * c.grip[i]!)
      to.lerpVectors(from, to, Math.min(1.12, grown))
      // Let go: the hand opens and falls to hang close under its own side of the body, stays there, and is drawn back into the shoulder. The arms go with the body and are never left where the sheet was.
      if (c.shed > 0) {
        const fall = 1 - Math.pow(1 - Math.min(1, c.shed / SHED.fall), 3)
        this.body.root.localToWorld(this.body.anchor(SHED.under[i]![0], SHED.under[i]![1], this.hang))
        this.root.worldToLocal(this.hang)
        this.hang.z = from.z - SHED.low
        to.lerp(this.hang, fall)
        to.lerp(from, back)
        look.arms.grip[i] = c.grip[i]! * (1 - fall)
      }
    }
    const a = this.to[0]!
    const b = this.to[1]!
    const span = Math.hypot(b.x - a.x, b.y - a.y)
    const held = Math.min(c.grip[0], c.grip[1]) * (c.shed > 0 ? 0 : 1)
    if (held > 0 && span > EDGE.least) {
      const ex = (b.x - a.x) / span
      const ey = (b.y - a.y) / span
      const away = (a.x + b.x - this.from[0]!.x - this.from[1]!.x) * -ey + (a.y + b.y - this.from[0]!.y - this.from[1]!.y) * ex < 0 ? -1 : 1
      const high = Math.min(1, Math.max(0, 0.5 + ey * EDGE.tilt))
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1
        const down = (EDGE.down[i]! + EDGE.reach * (i === 0 ? 1 - high : high)) * held * away
        this.to[i]!.x += side * ex * EDGE.out * held - ey * down
        this.to[i]!.y += side * ey * EDGE.out * held + ex * down
      }
      this.arms.inward = [[ex, ey], [-ex, -ey]]
    } else this.arms.inward = [null, null]
    this.arms.grown = c.shed > 0 ? (1 - SHED.short * Math.min(1, c.shed / SHED.fall)) * (1 - back) : grown
    this.arms.over = c.z + 2 * (Math.max(this.from[0]!.z, this.from[1]!.z) - c.z)
    const ax = this.from[1]!.x - this.from[0]!.x
    const ay = this.from[1]!.y - this.from[0]!.y
    const al = Math.hypot(ax, ay) || 1
    this.arms.axis = [ax / al, ay / al]
    this.arms.apply(this.from, this.to, look.arms)
  }

  dispose(): void {
    this.body.dispose()
    this.effects.dispose()
    this.arms.dispose()
    this.tape.dispose()
    this.gold?.dispose()
    this.trail?.dispose()
  }
}
