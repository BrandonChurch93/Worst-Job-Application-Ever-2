import type { PartMaker } from '../real/types'
import { parts as fightParts, scene as fight } from './fight'
import type { Scene } from './types'

// The scenes that are pages of their own, by the name of their entry in `scenes` of src/film-order.json.
export const SCENES: Record<string, Scene> = { fight }
// The makers of their real parts, each named after its scene.
export const sceneParts: Record<string, PartMaker> = { ...fightParts }
