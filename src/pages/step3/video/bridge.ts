import type { VideoBridge, VideoPlayer } from '../../../video/player'

export type { VideoPlayer }

export const bridge: VideoBridge = { player: null, hold: null, cues: null, gaveUp: false, off: false }
