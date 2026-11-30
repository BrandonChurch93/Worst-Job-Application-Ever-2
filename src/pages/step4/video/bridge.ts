import type { VideoBridge } from '../../../video/player'

export const bridge: VideoBridge & { went: 'press' | 'key' | 'alone' | 'skip' | null } = { player: null, hold: null, cues: null, gaveUp: false, off: false, went: null }
