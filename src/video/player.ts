import { config } from '../config'
import { fitPicture } from '../core/levelFit'
import { startLevelOf } from '../core/levelStart'
import { quality } from '../core/quality'
import { lessMotion, touchOnly } from '../ui/device'
import { standClock } from './stand'

export interface VideoPlayer {
  ready(): boolean
  enter(): void
  clock(): number
  over(): boolean
  gone(): boolean
  leave(): void
  // A video that stands on a picture part way and goes on when told (the boss film). The pinball video has none of these.
  standing?(): boolean
  stand?(): void
  // The seconds it has stood, by the wall's clock and not the page's: a machine that draws slowly waits as long as a fast one. Only the seconds the page was seen are counted. 0 while it does not stand.
  stood?(): number
  go?(at?: number): void
  beat?(): void
}

export interface VideoBridge { player: VideoPlayer | null; hold: { in: boolean; out: boolean } | null; cues: { name: string; at: number; clock: number }[] | null; gaveUp: boolean; off: boolean }

// Seconds of the file: `from` where the page joins in (the clock is counted from there), `stand` where the video stops on its picture until it is told to go on, `end` where it is over. Without `end` it is over at the end of the file.
// `picture` is the length of one picture of the file, so that a place is sought at the middle of its picture and never falls on the one before.
export interface VideoSpan { from: number; stand: number | null; end: number | null; picture: number }
export interface VideoFile { urls: string[]; mime: string; width: number; span?: VideoSpan }

export interface PlayerPlan {
  bridge: VideoBridge
  files: readonly VideoFile[]
  pick: <T extends { width: number; mime: string }>(files: readonly T[], buffer: number, plays: (mime: string) => string) => T | undefined
  fade: number
  // The word of the address that turns the video off or traces it, and the names the trace and the bridge are given on the window for a measuring run.
  param: string
  names: { trace: string; bridge: string }
  // Seconds after the page was last stepped at which a video that is over fades out by itself: the page has been left, and the next one is arriving under it. Without it the page says when (`gone`).
  outAfter?: number
  // A ring of light laid over the video while it stands, so that what is to be pressed is seen: its box in px of a picture `of` px in size, and the seconds of one pulse.
  ring?: { x: number; y: number; w: number; h: number; of: { w: number; h: number }; seconds: number }
}

interface Trace { buffer: number; width: number; asked: number; shown: number; played: number; fell: number; faded: number; left: number; waits: number; loaded: number; frames: { now: number; media: number; shown: number; count: number }[]; live: number[]; stood?: number; went?: number }

// The width of the stage's drawing buffer when the video is mounted. src/main.ts has sized the stage by then on a visit, and says so by the size it gave the canvas on the page.
// A run that asks for a step mounts every page before the stage is sized: the buffer is then the one the stage gets next, at the level it starts at.
function bufferWidth(canvas: HTMLCanvasElement, asked: URLSearchParams): number {
  if (canvas.style.width !== '') return canvas.width
  return fitPicture(window.innerWidth, window.innerHeight, window.devicePixelRatio, quality(startLevelOf(asked.get('quality'), config.live.defaultQuality)).pixelRatioCap, false).width
}

const fresh = (): VideoPlayer => ({ ready: () => false, enter: () => undefined, clock: () => 0, over: () => true, gone: () => true, leave: () => undefined })

// The `<video>` element of the live site: one for each plan, laid on the stage, silent, faded in on its first picture and out on its last. True when it was mounted.
export function mountPlayer(plan: PlayerPlan): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false
  const bridge = plan.bridge
  const asked = new URLSearchParams(window.location.search)
  const mode = asked.get('mode') ?? (lessMotion() && !touchOnly() && !asked.get('bot') ? 'film' : 'live')
  if (mode !== 'live' || (asked.get('clock') && asked.get(plan.param) !== 'trace')) return false
  bridge.player = fresh()
  const canvas = document.getElementById('stage') as HTMLCanvasElement | null
  const host = document.getElementById('controls')
  const video = document.createElement('video')
  const buffer = canvas ? bufferWidth(canvas, asked) : 0
  const pick = plan.pick(plan.files, buffer, (mime) => video.canPlayType(mime))
  if (!canvas || !host || !pick || asked.get(plan.param) === 'off') {
    bridge.off = true
    return true
  }
  const span = pick.span ?? null
  const place = (t: number): number => (span ? (Math.floor(t / span.picture + 1e-6) + 0.5) * span.picture : t)
  const from = span ? span.from : 0
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.disablePictureInPicture = true
  video.setAttribute('aria-hidden', 'true')
  video.tabIndex = -1
  video.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;margin:0;object-fit:fill;pointer-events:none;opacity:0;background:transparent'
  document.body.insertBefore(video, host)
  const ring = plan.ring && span ? document.createElement('div') : null
  if (ring) {
    ring.setAttribute('aria-hidden', 'true')
    ring.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;margin:0;box-sizing:border-box;pointer-events:none;opacity:0;border:2px solid rgba(255,238,205,0.95);border-radius:12px;box-shadow:0 0 18px 4px rgba(255,238,205,0.55),inset 0 0 14px rgba(255,238,205,0.3)'
    document.body.insertBefore(ring, host)
  }
  const trace: Trace | null = asked.get(plan.param) === 'trace' ? { buffer, width: pick.width, asked: -1, shown: -1, played: -1, fell: -1, faded: -1, left: -1, waits: 0, loaded: -1, frames: [], live: [] } : null
  const shared = window as unknown as Record<string, unknown>
  if (trace) shared[plan.names.trace] = trace
  if (trace) shared[plan.names.bridge] = bridge
  if (trace) bridge.cues = []
  let primed = false
  let state: 'idle' | 'entering' | 'rising' | 'playing' | 'standing' | 'falling' | 'gone' | 'done' = 'idle'
  let wait = 0
  let since = 0
  let stood = false
  let stoodAt = 0
  const seen = standClock()
  let finished = false
  let quiet = 0
  let last = 0
  const fit = (): void => {
    const r = canvas.getBoundingClientRect()
    video.style.left = `${r.left}px`
    video.style.top = `${r.top}px`
    video.style.width = `${r.width}px`
    video.style.height = `${r.height}px`
  }
  // The stage hides the system's pointer and draws the arrow itself, under the video: while the video stands for a press the system's pointer is shown over it.
  const hand = (on: boolean, now = 0): void => {
    const want = on ? 'default' : ''
    if (canvas.style.cursor !== want) canvas.style.cursor = want
    if (!ring || !plan.ring) return
    if (!on) {
      if (ring.style.opacity !== '0') ring.style.opacity = '0'
      return
    }
    const r = canvas.getBoundingClientRect()
    const b = plan.ring
    ring.style.left = `${r.left + (b.x / b.of.w) * r.width}px`
    ring.style.top = `${r.top + (b.y / b.of.h) * r.height}px`
    ring.style.width = `${(b.w / b.of.w) * r.width}px`
    ring.style.height = `${(b.h / b.of.h) * r.height}px`
    ring.style.opacity = String(0.25 + 0.6 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (now - stoodAt)) / (b.seconds * 1000))))
  }
  const seek = (t: number): void => { video.currentTime = place(t) }
  const starts = (t: number): number => (span ? Math.floor(t / span.picture + 1e-6) * span.picture - 1e-4 : t)
  // The marks of a span, looked at when a picture is shown and once a display frame: the video stops on the picture of its stand, and is over on the picture of its end.
  const marks = (media: number): void => {
    if (!span || state !== 'playing') return
    if (span.stand !== null && !stood && media >= starts(span.stand)) {
      stood = true
      state = 'standing'
      stoodAt = performance.now()
      seen.start(stoodAt, document.visibilityState === 'hidden')
      if (trace) trace.stood = stoodAt
      video.pause()
      seek(span.stand)
    } else if (span.end !== null && !finished && media >= starts(span.end)) {
      finished = true
      video.pause()
      seek(span.end)
    }
  }
  const frame = (now: number, meta: { mediaTime: number; expectedDisplayTime: number; presentedFrames: number }): void => {
    if (!span || Math.abs(meta.mediaTime - place(from)) <= span.picture) primed = true
    if (trace && state !== 'idle') trace.frames.push({ now, media: meta.mediaTime, shown: meta.expectedDisplayTime, count: meta.presentedFrames })
    marks(meta.mediaTime)
    video.requestVideoFrameCallback(frame)
  }
  const fall = (now: number): void => {
    state = 'falling'
    since = now
    if (trace) trace.fell = since
    video.pause()
  }
  const tick = (now: number): void => {
    if (state === 'idle' || state === 'gone' || state === 'done') return
    fit()
    if (span) hand(state === 'standing', now)
    if (state === 'entering') {
      if (trace) trace.live.push(now)
      if (--wait <= 0 && !bridge.hold?.in) {
        state = 'rising'
        since = now
        if (trace) trace.shown = now
      }
    }
    if (state === 'rising') {
      const k = Math.min(1, (now - since) / (plan.fade * 1000))
      video.style.opacity = String(k)
      if (k >= 1) {
        state = 'playing'
        if (trace) trace.played = now
        void video.play().catch(() => undefined)
      }
    } else if (state === 'falling') {
      const k = Math.min(1, (now - since) / (plan.fade * 1000))
      video.style.opacity = String(1 - k)
      if (k >= 1) {
        state = 'gone'
        if (trace) trace.faded = now
        if (plan.outAfter !== undefined) player.leave()
        return
      }
    } else if (state === 'playing') {
      marks(video.currentTime)
      if (plan.outAfter !== undefined) {
        quiet += Math.min(50, Math.max(0, now - last)) / 1000
        if ((finished || video.ended || video.error !== null) && quiet >= plan.outAfter && !bridge.hold?.out) fall(now)
      }
    }
    last = now
    requestAnimationFrame(tick)
  }
  const player: VideoPlayer = {
    ready() {
      const ok = primed && video.readyState >= 3 && !video.error
      if (trace && !ok) trace.waits++
      return ok
    },
    enter() {
      if (state !== 'idle') return
      state = 'entering'
      wait = 2
      fit()
      if (trace) trace.asked = performance.now()
      last = performance.now()
      requestAnimationFrame(tick)
    },
    clock: () => (state === 'playing' || state === 'standing' || state === 'falling' || state === 'gone' ? Math.max(0, video.currentTime - from) : 0),
    over: () => state === 'done' || state === 'falling' || state === 'gone' || finished || video.ended || video.error !== null,
    gone() {
      if (state === 'playing' || state === 'standing' || state === 'rising' || state === 'entering') {
        const was = state
        fall(performance.now())
        if (was === 'entering') state = 'gone'
      }
      return state !== 'falling'
    },
    leave() {
      if (state === 'idle') return
      state = 'idle'
      if (span) hand(false)
      stood = false
      finished = false
      quiet = 0
      video.style.opacity = '0'
      video.pause()
      video.currentTime = span ? place(from) : 0
      if (trace) trace.left = performance.now()
    }
  }
  if (span) {
    player.standing = () => state === 'standing'
    player.stood = () => (state === 'standing' ? seen.seconds(performance.now()) : 0)
    // The skip link: the video is put on the picture of its stand at once, whatever it shows.
    player.stand = () => {
      if (span.stand === null || state === 'idle' || state === 'standing' || state === 'falling' || state === 'gone' || state === 'done') return
      const was = state
      stood = true
      stoodAt = performance.now()
      seen.start(stoodAt, document.visibilityState === 'hidden')
      if (trace) trace.stood = stoodAt
      video.pause()
      seek(span.stand)
      if (was === 'playing') state = 'standing'
      else {
        // Not yet seen: it is shown at once on that picture, and the fade in is passed over.
        video.style.opacity = '1'
        state = 'standing'
      }
    }
    // The video goes on from its stand, or from the place named.
    player.go = (at?: number) => {
      if (state !== 'standing' && state !== 'playing') return
      stood = true
      if (at !== undefined) seek(at)
      if (trace) trace.went = performance.now()
      state = 'playing'
      quiet = 0
      void video.play().catch(() => undefined)
    }
    player.beat = () => { quiet = 0 }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') seen.hide(performance.now())
    else seen.show(performance.now())
    if (state !== 'playing' || video.ended || finished) return
    if (document.visibilityState === 'hidden') video.pause()
    else void video.play().catch(() => undefined)
  })
  window.addEventListener('resize', fit)
  video.addEventListener('error', () => {
    if (state === 'playing' || state === 'standing') state = 'done'
    if (span) hand(false)
  })
  if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(frame)
  else (video as HTMLVideoElement).addEventListener(span ? 'seeked' : 'loadeddata', () => { primed = true })
  void Promise.all(pick.urls.map((url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))))
    .then((pieces) => {
      video.src = URL.createObjectURL(new Blob(pieces, { type: pick.mime.split(';')[0] }))
      if (trace) trace.loaded = performance.now()
      video.load()
      if (span && place(from) !== 0) video.addEventListener('loadedmetadata', () => { video.currentTime = place(from) }, { once: true })
      bridge.player = player
    })
    .catch(() => undefined)
  return true
}
