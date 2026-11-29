import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { OUTLINE, UNIT } from '../src/cursor/contract'
import { pages } from '../src/pages'
import { BotDriver, type BotName } from '../src/stage/bots'
import { filmFlow, filmOptions, ScriptDriver, Stage, type Driver, type DrawList, type Shape } from '../src/stage/stage'

// Order H: the arrow the crank has struck lies in plain view. No raised block of the page stands over any part of it.
const LONG = 24.9
const FIRST = 3264
const film = (): Stage => new Stage({ mode: 'film', flow: filmFlow('step2').map((f) => (f.closes !== undefined ? { ...f, closes: LONG } : f)), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
const live = (driver: Driver, seed = config.seed): Stage => new Stage({ mode: 'live', flow: [{ page: 'step2' }, { page: 'step3' }], pages, driver, seed })
const names = (s: Stage): string[] => s.events.filter((e) => e.page === 'step2').map((e) => e.name)

// The arrow's own outline as points, a quarter of an outline unit apart. Struck flat it is drawn wider than it stands and its stem spreads, so the points are spread by FLAT about the outline's middle line. Against the film's frames at 1920 by 1080 the box of these points lies within 10 px of the box of the arrow's own pixels (pipeline/change002/step2-arrow-seen.md).
const FLAT = 1.3
const within = (x: number, y: number): boolean => {
  let odd = false
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [ax, ay] = OUTLINE[i]!
    const [bx, by] = OUTLINE[j]!
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
  }
  return odd
}
const POINTS: [number, number][] = []
for (let x = 0.125; x < 12; x += 0.25) for (let y = 0.125; y < 19; y += 0.25) if (within(x, y)) POINTS.push([x, y])

// The handle's arm and grip turn, and the list gives them where they lie unturned: they are left out here, and the pictures of the film answer for them.
const TURNS = new Set(['crank-arm', 'crank-grip'])
const over = (s: Shape, x: number, y: number): boolean => {
  if (s.kind === 'disc') return Math.hypot(x - (s.x + s.w / 2), y - (s.y + s.h / 2)) <= s.w / 2
  return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h
}
const shapes = (s: Stage): Shape[] => {
  const list: DrawList = []
  s.page.draw(list)
  return list as Shape[]
}
// Where the arrow's points lie on the page, from its pose: turned about its tip as the view turns it.
const body = (s: Stage): [number, number][] => {
  const c = s.cursor.pose()
  const a = c.lean + c.spin
  const k = UNIT * c.scale
  const wide = s.cursor.damaged ? FLAT : 1
  return POINTS.map(([u, v]) => {
    const px = (u - 6) * wide + 6
    return [c.x + k * (px * Math.cos(a) - v * Math.sin(a)), c.y + k * (px * Math.sin(a) + v * Math.cos(a))]
  })
}
// The share of the arrow's points that no higher block stands over, from the arrow's pose and the page's own draw list.
function seen(s: Stage): number {
  const z = s.cursor.pose().z
  const blocks = shapes(s).filter((b) => b.kind !== 'text' && !TURNS.has(b.id) && b.z1 > z + 0.5)
  const points = body(s)
  return points.filter(([x, y]) => !blocks.some((b) => over(b, x, y))).length / points.length
}
// The least distance from the arrow's points to the box of the sign's words.
function clear(s: Stage): number {
  const words = shapes(s).find((b) => b.id === 'crank-sign-words')
  if (!words) return Infinity
  let least = Infinity
  for (const [x, y] of body(s)) least = Math.min(least, Math.hypot(Math.max(words.x - x, 0, x - words.x - words.w), Math.max(words.y - y, 0, y - words.y - words.h)))
  return least
}
const frameStep = (frame: number): number => Math.round(((frame - FIRST) / 60) * stepHz)

describe('the struck arrow of step 2 lies in plain view', () => {
  it('is wholly seen in the film while it lies, at four frames from 75.0 to 76.2 s', () => {
    const s = film()
    for (const frame of [4500, 4524, 4548, 4572]) {
      s.advance(frameStep(frame) - s.step)
      expect(s.cursor.damaged, `frame ${frame}`).toBe(true)
      expect(seen(s), `frame ${frame}`).toBeGreaterThanOrEqual(0.97)
    }
  })

  // Past frame 4600 the machine sinks under the arrow and the list's heights no longer tell what is drawn: there the measure of the film's own pixels answers (pipeline/change002/step2-arrow-seen.md).
  it('is wholly seen in every step of the film from the blow until it sets out for Continue', () => {
    const s = film()
    s.advance(frameStep(4469) - s.step)
    let least = 1
    let at = -1
    while (s.step < frameStep(4600)) {
      s.advance(1)
      const share = seen(s)
      if (share < least) {
        least = share
        at = s.step
      }
    }
    expect(least, `step ${at}`).toBeGreaterThanOrEqual(0.97)
  })

  // Order I: from the last STOP to where it watches the reels it goes round the cabinet's corner, not under it. The model starts at frame 4000: at 3997 the arrow steps onto the button and the list's height is not what is drawn. From frame 4029 the coins fly in front of it, and that is left as it is.
  it('is wholly seen in every step of the film on its way from the last STOP button to the lever', () => {
    const s = film()
    s.advance(frameStep(4000) - s.step)
    let least = 1
    let at = -1
    while (s.step < frameStep(4028)) {
      s.advance(1)
      const share = seen(s)
      if (share < least) {
        least = share
        at = s.step
      }
    }
    expect(least, `step ${at}`).toBeGreaterThanOrEqual(0.97)
  })

  it('lies still in the film from its landing until it sets out for Continue, clear of the words of the sign', () => {
    const s = film()
    s.advance(frameStep(4500) - s.step)
    const at = { x: s.cursor.pose().x, y: s.cursor.pose().y }
    let strayed = 0
    let least = Infinity
    while (s.step < frameStep(4570)) {
      s.advance(1)
      const c = s.cursor.pose()
      strayed = Math.max(strayed, Math.hypot(c.x - at.x, c.y - at.y))
      least = Math.min(least, clear(s))
    }
    expect(strayed).toBeLessThanOrEqual(3)
    while (s.step < frameStep(4600)) {
      s.advance(1)
      least = Math.min(least, clear(s))
    }
    expect(least).toBeGreaterThanOrEqual(10)
  })

  it('is wholly seen on the live site from the blow until it is whole again, whoever turns the crank', () => {
    let struck = 0
    for (const bot of ['keen', 'clumsy', 'random'] as BotName[]) {
      for (const seed of [config.seed, config.seed + 1, config.seed + 2]) {
        const l = live(new BotDriver(bot, seed), seed)
        while (!names(l).includes('flatten') && l.page.id === 'step2' && l.time < 90) l.advance(1)
        if (!names(l).includes('flatten')) continue
        struck++
        let least = 1
        let at = -1
        while (l.page.id === 'step2' && l.cursor.damaged) {
          l.advance(1)
          const share = seen(l)
          if (share < least) {
            least = share
            at = l.step
          }
        }
        expect(least, `${bot} seed ${seed} step ${at}`).toBeGreaterThanOrEqual(0.97)
      }
    }
    expect(struck).toBeGreaterThan(0)
  })
})
