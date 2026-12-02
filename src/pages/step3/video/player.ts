import { mountPlayer } from '../../../video/player'
import { bridge } from './bridge'
import manifest from './manifest.json'
import { pickFile, VIDEO } from './plan'

const sources = import.meta.glob('./pinball.*.part', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const files = (manifest.files as { parts?: string[]; mime: string; width: number }[]).map((f) => ({ urls: (f.parts ?? []).map((p) => sources[`./${p}`] ?? ''), mime: f.mime, width: f.width })).filter((f) => f.urls.length > 0 && f.urls.every((u) => u !== ''))

let mounted = false

export function mountVideo(): void {
  if (mounted) return
  mounted = mountPlayer({ bridge, files, pick: pickFile, fade: VIDEO.fade, param: 'video', names: { trace: 'videoTrace', bridge: 'videoBridge' } })
}
