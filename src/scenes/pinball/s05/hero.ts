// PINBALL SCENE, THE COMET, the hero layer: the arrow sealed in his ball. He only turns: point first along his heading, his tip held on HQ's door over the
// flight. Until the pose kit's acts are called here, a stand-in pose (../kit/s05-body.ts) seats him; it sets no size.
import type { Cursor } from '../contract'
import { standInLens, standInPose } from '../kit/s05-body'
import { hero } from '../kit/s05-hero'
import { spanTake } from '../kit/s05-standin-take'

export const cursor: Cursor = (at) => standInPose(at.n, spanTake, hero(at.n, spanTake), standInLens(at.n, spanTake))
