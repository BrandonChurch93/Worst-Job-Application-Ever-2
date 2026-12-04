# The kit of the fight scene

One file a body owner, named after the body: `machine.ts`, `hero.ts`, `beams.ts`, `room.ts`, `sky.ts`, `wreck.ts`.

A kit file may export `parts`: the makers of the scene's real parts, by part name. Every part name starts with `fight-`. The scene finds a kit file by its place; no shared file is edited to add one.

A kit file calls the old bodies; it edits none of them. What a cell puts on the draw list as a shape with a `part` of the kit is made real by that part's maker.
