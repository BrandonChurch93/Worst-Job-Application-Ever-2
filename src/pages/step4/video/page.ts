import { config, stepHz } from '../../../config'
import { LAST as FINISH } from '../../../boss/tune'
import { words } from '../../../shell/words'
import type { Emit, Hint, PageContext, PageLogic, StepIo } from '../../../stage/types'
import { bridge } from './bridge'
import manifest from './manifest.json'
import states from './states.json'
import { BOSS_PLAY, BOSS_VIDEO } from './table'

// Where the visitor is with the video: before the tick of the box, the video plays, it stands on the hand-back, it runs on to its end, the page's own picture lies under it while it fades, and after it.
interface Film { phase: 'before' | 'play' | 'stand' | 'run' | 'under' | 'after'; due: boolean; took: boolean; eased: number; ex: number; ey: number; ez: number; clock: number; sent: number; waited: number; stalled: number; idle: number; leave: boolean; done: boolean; time: number }

const fresh = (): Film => ({ phase: 'before', due: false, took: false, eased: 0, ex: 0, ey: 0, ez: 0, clock: 0, sent: 0, waited: 0, stalled: 0, idle: 0, leave: false, done: false, time: 0 })
const events = manifest.events as { at: number; name: string; x: number; y: number; hits: boolean }[]
const gags = manifest.gags as { frame: number; id: string }[]
const secondsTo = (step: number): number => (step - manifest.from.step) / stepHz
const STAND = secondsTo(manifest.stand.step)
const TURN = secondsTo(manifest.turn.step)
const LAST = secondsTo(manifest.last.step)
const B = BOSS_VIDEO.button
const M = BOSS_VIDEO.pressMargin

// The page's own state on the frame of the hand-back, given to the visitor: the arrow's figure is theirs to lead to the button.
function handed(io: StepIo): unknown {
  const p = JSON.parse(JSON.stringify(states.stand.page)) as { mode: string; end: { go: boolean; px: number; py: number } | null }
  p.mode = 'live'
  if (p.end) p.end = { ...p.end, go: false, px: io.pointer.x, py: io.pointer.y }
  return p
}

// Step 4 of the live site with the fight as a video: the page as it is until the visitor ticks the box, the video from there to the hand-back, and the press of the button theirs.
export function filmed(inner: PageLogic): PageLogic {
  let v = fresh()
  let live = false
  const on = (): boolean => live && v.phase !== 'before' && v.phase !== 'after'
  const relay = (io: StepIo, now: number, upTo: number, sound: boolean): void => {
    const lead = sound ? BOSS_PLAY.cueLead : 0
    while (v.sent < events.length && events[v.sent]!.at / stepHz <= Math.min(now + lead, upTo)) {
      const e = events[v.sent++]!
      const at = e.at / stepHz
      const play = !v.leave && now - at <= BOSS_PLAY.jumpMax
      if (play) io.emit(e.name, e.x, e.y, e.hits)
      if (play && sound) bridge.cues?.push({ name: e.name, at, clock: now })
    }
  }
  const stand = (io: StepIo): void => {
    const player = io.mode === 'live' ? bridge.player : null
    while (v.sent < events.length && events[v.sent]!.at / stepHz <= STAND) v.sent++
    v.clock = STAND
    v.leave = false
    v.stalled = 0
    v.idle = 0
    if (BOSS_VIDEO.handBack === 'stand') {
      v.phase = 'stand'
      player?.stand?.()
      return
    }
    v.phase = 'under'
    inner.load(handed(io))
    io.cursor.load(states.stand.cursor)
    io.cursor.take('video')
  }
  const page: PageLogic = {
    ...inner,
    get control(): 'pointer' | 'flippers' | 'film' { return live && (v.phase === 'play' || v.phase === 'run' || v.phase === 'under') ? 'film' : inner.control },
    reset(ctx: PageContext) {
      inner.reset(ctx)
      v = fresh()
      live = ctx.mode === 'live'
    },
    step(io: StepIo) {
      if (live && v.phase === 'after' && v.took) {
        v.took = false
        io.cursor.release()
      }
      if (!live || v.phase === 'after') return inner.step(io)
      const player = io.mode === 'live' ? bridge.player : null
      v.time = io.time
      player?.beat?.()
      if (v.phase === 'before' && !v.due) {
        let ticked = false
        const emit: Emit = (name, x, y, hits) => {
          if (name === 'checkbox') ticked = true
          io.emit(name, x, y, hits)
        }
        inner.step({ ...io, emit })
        v.due = ticked
        if (ticked) {
          const c = io.cursor.pose()
          v.ex = c.x
          v.ey = c.y
          v.ez = c.z
        }
        return
      }
      if (v.phase === 'before') {
        if (io.mode === 'live' && bridge.off) {
          v.phase = 'after'
          return inner.step(io)
        }
        // The page takes the arrow on the tick and brings it to the place the film's arrow has on the frame of the join in: the two lie on each other when the video is faded in.
        v.waited += io.dt
        v.eased = Math.min(BOSS_PLAY.ease, v.eased + io.dt)
        const k = v.eased / BOSS_PLAY.ease
        const e = k * k * (3 - 2 * k)
        const to = states.from.cursor
        v.took = true
        io.cursor.take('video')
        io.cursor.place(v.ex + (to.x - v.ex) * e, v.ey + (to.y - v.ey) * e, v.ez + (to.z - v.ez) * e)
        if (v.eased < BOSS_PLAY.ease) return
        if (player && !player.ready()) {
          if (v.waited < BOSS_PLAY.waitMax) return
          v.phase = 'after'
          bridge.gaveUp = true
          return
        }
        v.phase = 'play'
        v.took = false
        inner.load(states.from.page)
        io.cursor.load(states.from.cursor)
        io.emit('video-in', io.cursor.x, io.cursor.y)
        player?.enter()
        return
      }
      if (v.phase === 'play') {
        if (player && !bridge.hold) {
          v.stalled = player.clock() > v.clock ? 0 : v.stalled + io.dt
          if (v.stalled > BOSS_PLAY.stallMax) v.leave = true
        }
        const now = v.leave ? STAND : player ? (player.over() || player.standing?.() ? STAND : Math.min(STAND, Math.max(v.clock, player.clock()))) : Math.min(STAND, v.clock + io.dt)
        relay(io, now, STAND, player !== null && !v.leave)
        v.clock = now
        io.cursor.load(states.from.cursor)
        if (now >= STAND) stand(io)
        return
      }
      if (v.phase === 'stand') {
        v.idle += io.dt
        io.cursor.load(states.stand.cursor)
        const keyed = io.pointer.key === 'Enter' || io.pointer.key === ' '
        const pressed = io.pressed && io.pointer.x >= B.x - M && io.pointer.x <= B.x + B.w + M && io.pointer.y >= B.y - M && io.pointer.y <= B.y + B.h + M
        if (v.leave) {
          v.clock = TURN
          v.sent = events.length
          v.phase = 'run'
          bridge.went = 'skip'
          player?.go?.((BOSS_VIDEO.turnFrame - BOSS_VIDEO.joinFrame) / config.film.fps)
        } else if (keyed || pressed || (player?.stood ? player.stood() : v.idle) >= FINISH.alone) {
          v.phase = 'run'
          bridge.went = keyed ? 'key' : pressed ? 'press' : 'alone'
          player?.go?.()
        }
        return
      }
      if (v.phase === 'run') {
        if (player && !bridge.hold && !v.done) {
          v.stalled = player.clock() > v.clock ? 0 : v.stalled + io.dt
          if (v.stalled > BOSS_PLAY.stallMax) v.leave = true
        }
        const now = v.leave ? LAST : player && !player.over() ? Math.min(LAST, Math.max(v.clock, player.clock())) : Math.min(LAST, v.clock + io.dt)
        relay(io, now, TURN, player !== null && !v.leave)
        v.clock = now
        io.cursor.load(states.stand.cursor)
        if (now >= TURN) v.done = true
        return
      }
      io.cursor.load(states.stand.cursor)
      io.cursor.take('video')
      if (player && (bridge.hold?.out || !player.gone())) return
      v.phase = 'after'
      io.cursor.release()
      player?.leave()
      io.emit('video-out', io.cursor.x, io.cursor.y)
    },
    save: () => ({ page: inner.save(), film: { ...v } }),
    load(state) {
      const x = state as { page?: unknown; film?: Film } | null
      if (x && x.film && 'page' in x) {
        inner.load(x.page)
        v = { ...fresh(), ...x.film }
        live = true
      } else inner.load(state)
    },
    view: () => (on() && v.phase !== 'under' ? null : inner.view()),
    scroll: () => (on() && v.phase !== 'under' ? 0 : inner.scroll()),
    ignoring: () => (on() ? v.phase !== 'stand' : inner.ignoring()),
    led: () => (on() ? false : inner.led?.() ?? false),
    dark: () => live && v.phase === 'stand',
    hint(): Hint | null {
      if (!on() || v.phase === 'under') return inner.hint()
      return { x: B.x + B.w / 2, y: B.y + B.h / 2, down: v.phase === 'stand' && Math.floor(v.time * 6) % 2 === 0 }
    },
    button: () => (on() && v.phase === 'stand' ? { name: words('copy:step4.submit'), x: B.x, y: B.y, w: B.w, h: B.h } : null),
    skip() {
      if (!on()) {
        if (live && v.phase === 'before') v.phase = 'after'
        inner.skip()
      } else v.leave = true
    },
    done: () => (on() ? v.done : inner.done()),
    gag(): string | null {
      if (!on() || v.phase === 'under') return inner.gag()
      const frame = BOSS_VIDEO.joinFrame + v.clock * config.film.fps
      let id = gags[0]?.id ?? inner.gag()
      for (const g of gags) if (g.frame <= frame) id = g.id
      return id
    }
  }
  return page
}
