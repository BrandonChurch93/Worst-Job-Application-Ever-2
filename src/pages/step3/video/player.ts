import { config } from '../../../config'
import { fitPicture } from '../../../core/levelFit'
import { startLevelOf } from '../../../core/levelStart'
import { quality } from '../../../core/quality'
import { lessMotion, touchOnly } from '../../../ui/device'
import { bridge, type VideoPlayer } from './bridge'
import manifest from './manifest.json'
import { pickFile, VIDEO } from './plan'

interface Trace { buffer: number; width: number; asked: number; shown: number; played: number; fell: number; faded: number; left: number; waits: number; loaded: number; frames: { now: number; media: number; shown: number; count: number }[]; live: number[] }

const sources = import.meta.glob('./pinball.*.part', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const files = (manifest.files as { parts?: string[]; mime: string; width: number }[]).map((f) => ({ urls: (f.parts ?? []).map((p) => sources[`./${p}`] ?? ''), mime: f.mime, width: f.width })).filter((f) => f.urls.length > 0 && f.urls.every((u) => u !== ''))

// The width of the stage's drawing buffer when the video is mounted. src/main.ts has sized the stage by then on a visit, and says so by the size it gave the canvas on the page.
// A run that asks for a step mounts every page before the stage is sized: the buffer is then the one the stage gets next, at the level it starts at.
function bufferWidth(canvas: HTMLCanvasElement, asked: URLSearchParams): number {
  if (canvas.style.width !== '') return canvas.width
  return fitPicture(window.innerWidth, window.innerHeight, window.devicePixelRatio, quality(startLevelOf(asked.get('quality'), config.live.defaultQuality)).pixelRatioCap, false).width
}

let mounted = false

export function mountVideo(): void {
  if (mounted || typeof document === 'undefined' || typeof window === 'undefined') return
  const asked = new URLSearchParams(window.location.search)
  const mode = asked.get('mode') ?? (lessMotion() && !touchOnly() && !asked.get('bot') ? 'film' : 'live')
  if (mode !== 'live' || (asked.get('clock') && asked.get('video') !== 'trace')) return
  mounted = true
  bridge.player = { ready: () => false, enter: () => undefined, clock: () => 0, over: () => true, gone: () => true, leave: () => undefined }
  const canvas = document.getElementById('stage') as HTMLCanvasElement | null
  const host = document.getElementById('controls')
  const video = document.createElement('video')
  const buffer = canvas ? bufferWidth(canvas, asked) : 0
  const pick = pickFile(files, buffer, (mime) => video.canPlayType(mime))
  if (!canvas || !host || !pick || asked.get('video') === 'off') {
    bridge.off = true
    return
  }
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.disablePictureInPicture = true
  video.setAttribute('aria-hidden', 'true')
  video.tabIndex = -1
  video.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;margin:0;object-fit:fill;pointer-events:none;opacity:0;background:transparent'
  document.body.insertBefore(video, host)
  const trace: Trace | null = asked.get('video') === 'trace' ? { buffer, width: pick.width, asked: -1, shown: -1, played: -1, fell: -1, faded: -1, left: -1, waits: 0, loaded: -1, frames: [], live: [] } : null
  if (trace) (window as unknown as { videoTrace: Trace; videoBridge: typeof bridge }).videoTrace = trace
  if (trace) (window as unknown as { videoBridge: typeof bridge }).videoBridge = bridge
  if (trace) bridge.cues = []
  let primed = false
  let state: 'idle' | 'entering' | 'rising' | 'playing' | 'falling' | 'gone' | 'done' = 'idle'
  let wait = 0
  let since = 0
  const fit = (): void => {
    const r = canvas.getBoundingClientRect()
    video.style.left = `${r.left}px`
    video.style.top = `${r.top}px`
    video.style.width = `${r.width}px`
    video.style.height = `${r.height}px`
  }
  const frame = (now: number, meta: { mediaTime: number; expectedDisplayTime: number; presentedFrames: number }): void => {
    primed = true
    if (trace && state !== 'idle') trace.frames.push({ now, media: meta.mediaTime, shown: meta.expectedDisplayTime, count: meta.presentedFrames })
    video.requestVideoFrameCallback(frame)
  }
  const tick = (now: number): void => {
    if (state === 'idle' || state === 'gone' || state === 'done') return
    fit()
    if (state === 'entering') {
      if (trace) trace.live.push(now)
      if (--wait <= 0 && !bridge.hold?.in) {
        state = 'rising'
        since = now
        if (trace) trace.shown = now
      }
    }
    if (state === 'rising') {
      const k = Math.min(1, (now - since) / (VIDEO.fade * 1000))
      video.style.opacity = String(k)
      if (k >= 1) {
        state = 'playing'
        if (trace) trace.played = now
        void video.play().catch(() => undefined)
      }
    } else if (state === 'falling') {
      const k = Math.min(1, (now - since) / (VIDEO.fade * 1000))
      video.style.opacity = String(1 - k)
      if (k >= 1) {
        state = 'gone'
        if (trace) trace.faded = now
        return
      }
    }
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
      requestAnimationFrame(tick)
    },
    clock: () => (state === 'playing' || state === 'falling' || state === 'gone' ? video.currentTime : 0),
    over: () => state === 'done' || state === 'falling' || state === 'gone' || video.ended || video.error !== null,
    gone() {
      if (state === 'playing' || state === 'rising' || state === 'entering') {
        const from = state
        state = 'falling'
        since = performance.now()
        if (trace) trace.fell = since
        video.pause()
        if (from === 'entering') state = 'gone'
      }
      return state !== 'falling'
    },
    leave() {
      if (state === 'idle') return
      state = 'idle'
      video.style.opacity = '0'
      video.pause()
      video.currentTime = 0
      if (trace) trace.left = performance.now()
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (state !== 'playing' || video.ended) return
    if (document.visibilityState === 'hidden') video.pause()
    else void video.play().catch(() => undefined)
  })
  window.addEventListener('resize', fit)
  video.addEventListener('error', () => {
    if (state === 'playing') state = 'done'
  })
  if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(frame)
  else (video as HTMLVideoElement).addEventListener('loadeddata', () => { primed = true })
  void Promise.all(pick.urls.map((url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))))
    .then((pieces) => {
      video.src = URL.createObjectURL(new Blob(pieces, { type: pick.mime.split(';')[0] }))
      if (trace) trace.loaded = performance.now()
      video.load()
      bridge.player = player
    })
    .catch(() => undefined)
}
