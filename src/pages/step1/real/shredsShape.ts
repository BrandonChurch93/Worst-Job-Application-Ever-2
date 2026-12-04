import type { CursorPose } from '../../../cursor/body'

// The strips: each comes out from under the cover's edge at the pace the arrow goes in, tail end first, a little after its neighbour (`stagger` seconds), then falls open on the tray's floor within `fall` seconds: `apart` px between neighbours, turned up to `fan` radians, `drift` px down the tray.
// They gather tail to head: within the first `meet` of the gathering they swing into a fan hinged at the end of the tail, open `open` radians to each side, the strips of the middle more than their share of it (`even`) so that the tip is spread as a brush is, `step` of a step out of line and `hop` px off the floor. From `shut` the fan closes over `shutFor`, shut at the tail first and at the tip last, the strips of the wings up to `lag` later than those of the stem, and at `whole` the arrow is whole.
export const SHREDS = { start: 0.05, stagger: 0.05, fall: 0.18, apart: 1.15, fan: 0.21, drift: 9, lift: 5, meet: 0.25, open: 0.34, even: 0.5, step: 0.6, shut: 0.16, lag: 0.04, shutFor: 0.66, whole: 0.87, hop: 6 }

// The arrow as it stood when the cutters first had its tail, for the body the machine draws in its place: none until then.
export const TWIN: { pose: CursorPose | null } = { pose: null }
