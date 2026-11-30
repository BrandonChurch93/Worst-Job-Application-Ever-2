import { config } from '../../../config'
import { mountPlayer } from '../../../video/player'
import { pickFile } from '../../step3/video/plan'
import { bridge } from './bridge'
import manifest from './manifest.json'
import { BOSS_PLAY, BOSS_VIDEO } from './table'

const sources = import.meta.glob('./boss.*.part', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const cut = manifest.files as { file: string; parts: string[] }[]
const at = (frame: number, first: number): number => (frame - first) / config.film.fps
const files = BOSS_VIDEO.files.map((f) => {
  const parts = cut.find((c) => c.file === f.file)?.parts ?? []
  return {
    urls: parts.map((p) => sources[`./${p}`] ?? ''), mime: f.mime, width: f.width,
    span: { from: at(BOSS_VIDEO.joinFrame, f.first), stand: at(BOSS_VIDEO.standFrame, f.first), end: at(BOSS_VIDEO.lastFrame, f.first), picture: 1 / f.fps }
  }
}).filter((f) => f.urls.length > 0 && f.urls.every((u) => u !== ''))

const B = BOSS_VIDEO.button
const R = BOSS_PLAY.ring
let mounted = false

export function mountBossVideo(): void {
  if (mounted) return
  mounted = mountPlayer({ bridge, files, pick: pickFile, fade: BOSS_PLAY.fade, param: 'video', names: { trace: 'bossTrace', bridge: 'bossBridge' }, outAfter: BOSS_PLAY.outAfter, ring: { x: B.x - R.out, y: B.y - R.out, w: B.w + 2 * R.out, h: B.h + 2 * R.out, of: { w: 1920, h: 1080 }, seconds: R.seconds } })
}
