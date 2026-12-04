# Pinball effects: what exists and works today

Scope: film only. On the live site none of it draws or runs (last pixel check against the live page: 0 differing pixels). Code: `src/table/pinfx.ts` (all numbers), `src/table/real/lights/pinfx.ts` (drawing), `src/pages/step3/pinfx.ts` (timing), `tests/pinfx.test.ts` (its tests). Everything is triggered by event kinds and ids of the scene's event list (`film-events.json`), never by frame numbers; when a route or time moves, the effects move with it.

## Effects that exist

| Effect | Trigger | What it does |
|---|---|---|
| Burning clear ball | one named event (today the kick under "You're Fired") until the drain | tongues leaning back along the ball's real path, smoke, embers, a true warm light on the table, a pool of light on the floor; grows in 0.1 s, dies in 0.25 s |
| Smoulder | each frenzy before the fire is lit | smoke and a heat glow on the ball, no flame |
| Burning steel balls | any steel ball launched while the clear ball burns | orange fire, kept off the ball's own disc; an ember burst where it leaves |
| Scorch and trail | a burning ball striking or rolling on the floor | ragged black marks with glowing cinders (220 trail points kept) |
| Glowing wire | a burning ball riding a wire ramp | the two wires glow behind it |
| Ride / comet / stand | named events | one long body of flame on a ramp; a larger fire on the last shot; a low crown of flames on the rim when the ball stands |
| Town fire | a burning ball's strike on a listed building (firehouse, garage, police) | flames on the back of the roof, smoke column, burnt roof, warm light; all out at one named event |
| Steam | a named event at the firehouse | a 1.5 s burst of white steam, blown away by the fire |
| Blackout | named events | lamps out in a snap, back in a wave down the tier; ball glows as a coal; sparks |
| Storm at the inbox | named events | paper blizzard, lightning between the coffee cups, each cup's lamp flash and coffee splash on a strike |
| Riot fireworks | every tenth strike after a named event | built; none are drawn today |

## Limits

- The ball with the arrow stays clear glass: no flame is drawn over the arrow; fire behind the ball shows through at reduced strength. The fire's light on the glass and arrow exists only as a trial patch, not in the film.
- Known weak points today: the glass reads cold beside the flame; a long flame seen while the lens swings shows as parted tongues at draft (one flame body per shutter sample: 2 at draft, 8 at review, 24 at final); embers do not read as falling sparks; the steam has a flat straight lower edge.
- Added (glow) light hardly shows on bright surfaces; solid flames and laid-on pools do.
- A flame is capped at 0.6 of the frame's height when the lens is close.
- The effects run on the scene's clock. If the film slows a stretch, flames left behind stand for more film frames.
- The path memory is 100 film frames; flames, trail and wire glow need the ball's tracked path, so a ball must be a real ball of the table.
- Every effect is gone before the scene hands back to the live page.
- A new trigger needs a named event kind or id in the event list; a new look needs code.

## Cost in draw time (measured, one 4-core machine, whole scene with effects)

- Draft, 960x540, every second frame: 5 to 8 s a picture in near views; 29 to 46 s a picture in wide views of the whole table.
- One frame at review setting, 1920x1080: about 2 minutes.
- A 76-picture draft clip (2.5 s of film): about 10 minutes.
- The share of that time that is the effects alone: not measured.
