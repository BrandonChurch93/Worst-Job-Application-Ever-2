import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { ARENA, PILLARS } from '../src/arena/layout'
import { FEET, LAST_CUT, SHOTS, finishRig, finishShot, lowOf, marksOf, poseOf, rowOf, sideOf } from '../src/boss/finish/camera'
import { CAMERA, SHOUT } from '../src/boss/tune'
import { project } from '../src/stage/camera'

const FPS = config.film.fps
const FILM = marksOf(true, 0, SHOUT.fire - 0.45, Math.floor(SHOUT.fire * FPS) / FPS)
const LIVE = marksOf(false, 0, 2.3, 2.3 + CAMERA.roundLive)
const LAST = Math.round((FILM.fire + LAST_CUT) * FPS)
const FIRED = Math.round(FILM.fire * FPS)
const BOSS: [number, number, number] = [FEET[0] + 392, FEET[1] + 92, 40]
const eyeAt = (n: number): readonly number[] => poseOf(finishRig(n / FPS, FILM).rig).eye
const cuts = (): number[] => {
  const at: number[] = []
  for (let n = 1; n <= LAST; n++) {
    const [a, b] = [eyeAt(n - 1), eyeAt(n)]
    if (Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!) > 130) at.push(n)
  }
  return at
}

describe('the shots of the finish in the film', () => {
  it('are on as committed, and the live site has none of them', () => {
    expect(SHOTS.on).toBe(true)
    const with_ = Array.from({ length: 400 }, (_, n) => finishRig(n / FPS, LIVE))
    SHOTS.on = false
    const without = Array.from({ length: 400 }, (_, n) => finishRig(n / FPS, LIVE))
    SHOTS.on = true
    expect(with_).toEqual(without)
  })

  it('are the dive onto the face, the low wide view, then behind him at the fire, side-on across the room, beside the boss, above the boss and the rise to the top: five cuts, none inside 6 frames after the fire, and none is shorter than 12 frames', () => {
    const at = cuts()
    console.log('cuts, frames after the arms', JSON.stringify(at))
    expect(at.length).toBe(5)
    expect(at.slice(2).map((n) => n - FIRED)).toEqual([26, 92, 141])
    expect(Math.abs(at[1]! - FIRED)).toBeLessThanOrEqual(1)
    expect(Math.round(rowOf('rise').from * FPS)).toBe(198)
    expect(Math.round(rowOf('top').from * FPS)).toBe(246)
    expect(Math.round(LAST_CUT * FPS)).toBe(318)
    const ends = [0, ...at, LAST]
    for (let i = 1; i < ends.length; i++) expect(ends[i]! - ends[i - 1]!, `shot ${i}`).toBeGreaterThanOrEqual(12)
  })

  it('keep the body of the arrow inside the frame in every low view until the lens goes to the boss, and the boss inside the frame from there until the lens is straight above', () => {
    for (let n = Math.round((FILM.fire + rowOf('hit').from) * FPS); n < Math.round((FILM.fire + rowOf('top').from) * FPS); n++) {
      const p = project(finishShot(n / FPS, FILM)!.pose, BOSS)
      expect(p.depth > 0 && p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080, `frame ${n}, the boss`).toBe(true)
    }
    for (let n = 0; n < Math.round((FILM.fire + rowOf('hit').from) * FPS); n++) {
      const shot = finishShot(n / FPS, FILM)
      if (!shot || shot.low <= 0.5) continue
      for (const z of [60, 120]) {
        const p = project(shot.pose, [FEET[0], FEET[1], z])
        expect(p.depth > 0 && p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080, `frame ${n}, z ${z}`).toBe(true)
      }
    }
  })

  it('look straight down on no frame before the rise, and from 35 to 45 degrees above while the boss comes apart', () => {
    for (let n = FIRED; n < Math.round((FILM.fire + rowOf('rise').from) * FPS); n++) expect(finishRig(n / FPS, FILM).rig.el, `frame ${n}`).toBeLessThanOrEqual(45)
    for (let n = Math.round((FILM.fire + rowOf('apart').from) * FPS); n < Math.round((FILM.fire + rowOf('rise').from) * FPS); n++) expect(finishRig(n / FPS, FILM).rig.el, `frame ${n}`).toBeGreaterThanOrEqual(35)
    expect(finishRig(FILM.fire + rowOf('top').from, FILM).rig.el).toBe(90)
  })

  it('never show the figure edge on while it charges or as it fires', () => {
    let least = Infinity
    let where = -1
    for (let n = Math.round(rowOf('face').from * FPS); n < Math.round((FILM.fire + rowOf('hit').from) * FPS); n++) {
      const r = finishRig(n / FPS, FILM)
      if (lowOf(r.rig) <= 0.5) continue
      const off = Math.abs(sideOf(r.rig))
      if (off < least) [least, where] = [off, n]
    }
    console.log('least degrees off the plane of the figure', least.toFixed(1), 'frame', where)
    expect(least, `frame ${where}`).toBeGreaterThanOrEqual(CAMERA.thin)
  })

  it('pass no pillar close', () => {
    let least = Infinity
    let where = ''
    for (let n = 0; n <= LAST; n++) {
      const shot = finishShot(n / FPS, FILM)
      if (!shot) continue
      const [x, y, z] = [shot.pose.eye[0] + 960, 540 - shot.pose.eye[1], shot.pose.eye[2]]
      for (const p of PILLARS) {
        const half = ARENA.pillar.side / 2
        const d = Math.hypot(Math.max(0, Math.abs(x - p.x) - half), Math.max(0, Math.abs(y - p.y) - half), Math.max(0, z - ARENA.pillar.high))
        if (d < least) [least, where] = [d, `frame ${n}, ${p.id}`]
      }
    }
    console.log('nearest body of a pillar to the lens, px', least.toFixed(1), where)
    expect(least, where).toBeGreaterThanOrEqual(85)
  })
})
