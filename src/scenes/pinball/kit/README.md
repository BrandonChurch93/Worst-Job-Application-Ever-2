# The kit of the pinball scene

One file an owner: `path.ts` (the ball's place and speed for every frame, the pinball builder's, and the take is written from it), `fx.ts` (fire, jet, ring, blackout, breaking, pay-out: the effects helper's), `poses.ts` (the arrow's acts: the pose builders').

A kit file may export `parts`: the makers of the scene's real parts, by part name. Every part name starts with `pinball-`. The scene finds a kit file by its place; no shared file is edited to add one.

A kit file calls the old table's bodies; it edits none of them. What a cell puts on the draw list as a shape with a `part` of the kit is made real by that part's maker.
