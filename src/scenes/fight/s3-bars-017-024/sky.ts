// FIGHT SCENE, WALK UP AND WAKING, the sky layer (the sky helper's cell): the old sky, given its storm, dark, strokes and ring by the frame.
import type { Draw } from '../contract'
import { skyShape } from '../kit/sky'

export const draw: Draw = (at, out) => { out.push(skyShape(at)) }
