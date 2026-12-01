import { roomLight } from '../../arena/roomlight'
import { CUE } from './cues'

export const dayBack = (frame: number, light: number): number => (frame > CUE.GONE ? Math.max(0, 1 - light / roomLight(CUE.GONE)) : 0)
