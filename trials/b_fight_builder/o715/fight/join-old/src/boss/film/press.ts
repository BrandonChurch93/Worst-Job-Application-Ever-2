import { CUE } from './cues'

export const PRESS_FILM = {
  on: true as boolean,
  at: 0,
  deep: 12,
  squash: 0.5,
  curve: [[0, 0], [0.5, 0.7], [1, 1], [2, 0.6], [3, 0.28], [4, 0.09], [5, 0]],
  grit: { count: 44, life: [7, 13], out: [10, 34], up: [2, 7], size: [1.1, 2.6], late: 1.5, pale: [0.5, 0.47, 0.43], dark: [0.1, 0.09, 0.08] },
  socket: { tone: 0x0d0c0b, high: 9 },
  ring: { life: 10, late: 1.5, puffs: 24, size: [8, 15], grow: 0.7, clear: 0.9, out: [3, 15], rise: 5, high: 16, alpha: 0.5, tone: [0.74, 0.69, 0.62] }
} as const

export const pressContact = (): number => CUE.PRESS + PRESS_FILM.at

export function pressDipAt(frame: number | null): number | null {
  const sw = (globalThis as any).__sw
  if (frame === null || !PRESS_FILM.on || sw?.oldDip) return null
  if (sw?.noDip) return 0
  const t = frame - pressContact(), C = PRESS_FILM.curve, deep = typeof sw?.deep === 'number' ? sw.deep : PRESS_FILM.deep
  if (t <= 0 || t >= C[C.length - 1]![0]!) return 0
  for (let i = 1; i < C.length; i++) {
    const a = C[i - 1]!, b = C[i]!
    if (t <= b[0]!) return deep * (a[1]! + ((b[1]! - a[1]!) * (t - a[0]!)) / (b[0]! - a[0]!))
  }
  return 0
}
