// scratch, unread (order 715), imported by nothing: would replace: UNKNOWN (an older trial form, not sorted); from tmp/chk/src/table/pinfx.ts on the effects helper's machine; md5 of this file without this line 70af28cc285cd148c4b23e8b40a7b0a8.
// The effects of the pinball scene in the film: the burning ball and what goes with it. The live site draws none of it. Lengths are in balls, times in seconds, speeds in balls a second.
// Every effect hangs on the kinds and ids of `src/pages/step3/film-events.json`, never on a frame number.

// The way a ball went: the page keeps where every ball was at each of the last `points` film frames (`hz` a second), so a flame can lie along the way the ball really came. `gone` marks a ball that was not on the table.
export const TRACK = { hz: 60, points: 100, gone: -9999 }

// The fire. A ball is set alight by the event `light` (the kick under the sign "You're Fired") and burns until `out`; a steel ball launched after that burns from its launch until it is gone. `rise` is how long the fire takes to reach its size, `burst` how long the flash of catching fire lasts, `die` how long it takes to go out.
// `flames`: tongues a ball, each living `life` seconds (longer or shorter by `lifeVary`), born on the ball's shell `shell` from its middle, `wide` across at birth and at death (half widths), climbing `climb` a second, leaning back along the way the ball came by `lean` seconds of its speed against its climb, swaying `sway` to the side `swayHz` times a second. A tongue's tip stands `tall` above its root on a ball at rest and up to `stretch` times more on a fast one (`stretchBy` for each ball a second), and it is never more than `slim` times as long as it is wide. No two are a size: `sizes` is the least and the most of it, many small and a few large. The tail comes off in gusts `gustHz` times a second, which thin it by up to `gusts`; a share `licks` of its tongues breaks free and lives `lickLife` times as long, left behind alone. A ball slower than `fast` balls a second keeps its tongues for only `slowLife` of their life at rest, so its fire is short and upright; a fast ball's is a long tail. A share `crown` of the tongues stays on the ball and stands up (they live `crownLife` of a life, are dragged back by only `crownDrag` of the way and lean `crownLean` as much); the rest is the tail, of which up to `torn` are torn out toward its end. `heat` is how strong the soft glow of heat round the fire is (added light: it shows where the picture is dark). `pool` is how far the pool of warm light reaches that the fire throws on the floor of the table, `poolLevel` how strong it is.
// `smoke`: puffs a ball, each living `smokeLife`, born `smokeFrom` seconds behind the ball, `smokeWide` across at birth and death, climbing `smokeClimb` a second, as thick as `smokeDark`; lit by the fire (`smokeLit`) where it leaves it and going grey (`smokeGrey`), so it is seen on a dark table too.
// `embers`: sparks a ball, each living `emberLife`, thrown `emberOut` sideways and `emberUp` upward, falling at `emberFall`, `emberWide` across and drawn `emberLong` seconds of their speed long.
// `light`: the true light a burning ball throws, how strong, how far, how high over the ball's middle, and how much it flickers, `flickerHz` times a second.
// The riot. No tongue of the tail is left farther than `reach` balls behind the ball along the way it came (first number: one ball alone; second: while steel balls burn too). While steel balls burn every tail is cut to `riotKeep` of its life (about 0.2 s) and only its first third is solid, so old fire never piles up where the balls cross their ways, the tongues are stretched by speed only `riotStretch` as much, and a steel ball has `steelShare` of the tongues at `steelSize` of the size with a tail `steelReach` as long, a third of the smoke and half the embers. The flames on the ball are drawn `over` balls nearer the camera than they stand, so a part of the table right under the ball does not cut them. A steel ball's fire throws `steelLight` of the clear ball's light and is drawn at `steelDim` of its brightness with no white in it, so the clear ball is the brightest thing on the table.
// `hero`: within this many ball radii of the clear ball's middle, as the camera sees it, no flame is drawn (first number) and from the second on all of it, so the arrow is seen. Fire that lies behind the ball is seen through its glass at `heroBehind` of its strength. `screen`: seen from close, no tongue is taller in the picture than this share of its height, so the fire never fills the frame.
// On a clear ball at rest the fire stands `restTall` of its moving height (about 1.2 ball widths over the ball), behind and round it. `steelClear` of a steel ball's own disc is kept free of its flames, so the ball reads through its fire. `corona` is how far (in ball radii from its middle) the clear ball's own white-gold corona of flame reaches at most: torn by noise, mostly above the ball, with gaps, drawn in the film only while the ball burns. `steelRim` is the strength of the orange rim a burning steel ball wears in the blackout. `arrowLamp`: a white light of this power stands this many balls from the burning clear ball's middle toward the camera and reaches this many balls, so the arrow in it is lit and never a dark mark (not in the comet of the last shot, whose own light is enough). On the ball's run down the garage's coils, from each event `coilFrom` of the clear ball to the next event `coilTo` after it (eased over `coilEase` seconds inside both ends), the glass decks stand as near to that lamp as the arrow does and it whitened them more than him: there the lamp is `arrowCoil` instead (its power, its place and its reach, as `arrowLamp`), white, inside the glass and of a short reach, so its light falls on him and not on the decks.
export const FIRE = {
  light: 'firehouse-kick',
  out: ['drain', 'ball-open'],
  rise: 0.1,
  burst: 0.22,
  die: 0.25,
  flames: 110,
  life: 0.75,
  reach: [16, 6],
  riotKeep: 0.3,
  riotStretch: 0.3,
  steelShare: 0.3,
  steelClear: 0.75,
  restTall: 0.6,
  corona: 2.6,
  arrowLamp: [6, 0.7, 1.5],
  arrowCoil: [3, 0.42, 0.75],
  coilFrom: 'spiral',
  coilTo: 'frenzy-start',
  coilEase: 0.05,
  steelRim: 1,
  steelSize: 0.45,
  steelReach: 0.4,
  over: 0.8,
  lifeVary: 0.5,
  shell: 0.34,
  wide: [0.62, 0.24],
  climb: 1.9,
  lean: 0.4,
  sway: 0.3,
  swayHz: 5,
  tall: 0.95,
  stretch: 1.5,
  stretchBy: 0.1,
  slim: 4.4,
  sizes: [0.7, 1.8],
  gusts: 0.8,
  gustHz: 13,
  licks: 0.1,
  lickLife: 1.3,
  crown: 0.34,
  splay: 0.75,
  splayBurst: 1.2,
  burstTall: 0.9,
  crownFast: 0.5,
  crownLife: 0.45,
  crownDrag: 0.12,
  crownLean: 0.34,
  torn: 0.8,
  fast: 12,
  slowLife: 0.36,
  heat: 0.05,
  pool: 2.6,
  poolLevel: 0.62,
  smoke: 44,
  smokeLife: 0.42,
  smokeFrom: 0.5,
  smokeWide: [0.1, 0.26],
  smokeClimb: 1.5,
  smokeDark: 0.38,
  smokeLit: [0.13, 0.085, 0.06],
  smokeGrey: [0.085, 0.085, 0.088],
  embers: 30,
  emberLife: 0.6,
  emberOut: [1.5, 7],
  emberUp: [2, 9],
  emberFall: 30,
  emberWide: 0.045,
  emberLong: 0.022,
  lightPower: 2.5,
  steelLight: 0.4,
  steelDim: 0.8,
  lightReach: 5,
  lightHigh: 1.5,
  flicker: 0.35,
  flickerHz: 17,
  hero: [0.86, 1.3],
  heroBehind: 0.6,
  screen: 0.6
}

// Before it is set alight the ball could smoulder in a frenzy: smoke and a glow of heat, no flame, from the events of these kinds, `rise` and `die` seconds in and out, `first` strong in the first frenzy and `more` stronger with every frenzy after it. It is switched off (`first` and `more` are 0): at film size it added nothing and at real size it lay over the picture like a fogged lens, with no source. The ball carries nothing of the effects before it is set alight.
export const SMOULDER = { from: 'frenzy-start', to: 'frenzy-end', rise: 0.4, die: 0.5, first: 0, more: 0 }

// The scorch a burning ball leaves where it strikes: a ragged black mark `scorch` across (least and most), darkening the floor by `dark`, lying `lift` page pixels over it, with cinders that glow for `glow` seconds. `skip`: things struck in the air, which leave no mark on the floor. The page keeps the `marks` newest. They lie until the event `until` (the scene leaves the table there and the film hands the page back as the live site has it, with a clean table) and fade over the `fade` seconds before it.
export const SCORCH = { scorch: [1.5, 2.3], dark: 0.82, lift: 2, glow: 2, marks: 64, skip: ['street.highway', 'street.garage'], until: 'ball-open', fade: 0.4 }

// The trail a burning ball scorches into the floor it rolls on: the page keeps a point every `gap` of the way while the ball's foot is within `near` of its tier's floor, the `points` newest. Each is drawn as a ragged burn `wide` across, darkening the floor by `dark`; its cinders glow for `glow` seconds. The oldest `thin` of the points fade, so none is seen to go.
export const TRAIL = { gap: 0.3, near: 0.2, points: 220, wide: [0.8, 1.2], dark: 0.8, glow: 2, thin: 30 }

// The colours of the fire in linear light, from its edge to its heart: the clear ball burns white and gold with a cyan root and rim, a steel ball burns orange.
export const FLAME_CLEAR: [number, number, number][] = [[0.16, 0.015, 0.0], [1.15, 0.2, 0.015], [1.5, 0.78, 0.1], [1.5, 1.36, 0.72]]
export const FLAME_STEEL: [number, number, number][] = [[0.13, 0.016, 0.0], [1.1, 0.17, 0.01], [1.4, 0.5, 0.04], [1.5, 1.1, 0.35]]
export const ROOT_CLEAR: [number, number, number] = [0.1, 1.45, 1.9]
export const LIGHT_CLEAR: [number, number, number] = [1, 0.74, 0.38]
export const LIGHT_STEEL: [number, number, number] = [1, 0.46, 0.13]

// The wire a burning ball has ridden glows: where the foot of the ball was more than `over` above its tier's floor, the two wires under it (`across` page pixels to each side of its way, `up` over its foot, `wide` across, drawn `lift` nearer the camera than the wire's middle) glow yellow-hot right behind the ball, where they show through the flames, and cool to the dull red `colour` and to nothing over `frames` film frames.
export const RAIL = { frames: 60, over: 0.25, across: 36, up: 10, wide: 6, lift: 9, colour: [0.95, 0.1, 0.012] }

// The town catches fire (a trial on `on`): a building burns on its roof from the first strike of a burning ball on it (a strike whose id is the building's or starts with it), or from an event of a kind named for it in `pass` when a burning ball makes it (the garage by `spiral`: the rail carries no strikes after the kick), until the event `out`. `rise` seconds to its size; `tongues` flames on the back `share` of the roof so the sign on its front stays clear, none taller than `tall` of the building's height (at most `most` balls), `wide` across, living `life`; `smoke` thin puffs, `smokeDark` thick, climbing `smokeClimb`; a warm light of `light` over the roof reaching `reach`, which lights its walls and windows. At `out` all go out in one beat: a gust runs from where the ball went at `gust` balls a second, each fire lasts `die` seconds once it reaches it. Over each fire stands a column of dark smoke lit orange from below: `column` broad pieces living `columnLife` seconds, climbing `columnClimb` balls a second, `columnWide` across (half widths, at birth and at death), `columnDark` thick. It leans toward the middle of the table by `columnDraw` of its climb (the fire on the floor draws the air in). `embers` embers rise from it at `emberRise` balls a second and drift `emberDrift` to the side, living `emberLife`, `emberWide` across; a few bright, most dim. Seen from above the tongues lie flat, so there they lean `lean` toward the lens and a bed of glowing roof `bed` of the roof across, `bedPower` strong, lies under them. A column the lens stands close to is thinned: from where a ball at its depth is `columnClose` of half the frame's height across (the first number) down to `columnThin` of itself at the second, so it is no grey wall across the picture.
export const TOWN = { on: ['street.firehouse', 'street.garage', 'street.police'], pass: { 'street.garage': ['spiral'] } as Record<string, string[]>, out: 'drain', rise: 0.5, tongues: 46, share: 0.55, tall: 0.8, most: 1.5, wide: 0.4, life: 0.55, smoke: 7, smokeLife: 0.5, smokeDark: 0.3, smokeClimb: 1.6, light: 1.3, reach: 3.2, gust: 45, die: 0.3, lean: 1, bed: 0.42, bedPower: 1.1, column: 14, columnLife: 2.2, columnClimb: 2.4, columnWide: [0.7, 1.3], columnDark: 0.85, columnDraw: 0.25, columnClose: [0.2, 0.34], columnThin: 0.3, embers: 14, emberLife: 2, emberRise: [1, 3], emberDrift: 1.2, emberWide: 0.05 }
// The roof under a fire burns black (film only, on the buildings of `on`): a burnt patch drawn by the floor mesh, laid `lift` over the sunken deck of the roof and no larger than the deck's rectangle, so no pixel of the building itself is changed. The burn starts `small` across under the middle of the flames and spreads over the first `grow` seconds of the fire to `reach` (both in half widths of the deck) behind a ragged front; `dark` at its darkest, its front and its cracks glowing by `glow` while the fire burns. As it spreads the bed of glowing roof under the flames falls to `bed` of itself where the lens looks down onto the deck, or its light would wash the black out; a low lens, which sees no deck, keeps the whole glow (`down`: how much the lens looks down, 0 level and 1 from straight above, where the fall begins and where it is whole; the film's front views stand under the first number, its views from above over the second). The patch goes out with the fire. Where the deck lies (how far under the building's top, how far inside its outline) is read from the roof's own file, `FIREHOUSE_DECK` in src/table/real/models/street/firehouse.ts.
export const CHAR = { on: ['street.firehouse'], small: 0.15, grow: 5, reach: 1.1, dark: 0.97, glow: 0.45, lift: 2.5, bed: 0.1, down: [0.45, 0.55] }

// The ride on the wire. From each event `from` of the clear ball to the next event `to` after it (eased in and out over `ease` seconds) its fire is one body of flame from the ball backwards: `pieces` broad tongues that overlap, laid along the way the ball came from `clear` balls behind its middle to `long` balls behind it, sliding back from the ball to the tail `flow` of them a second, each `tall` balls long, `wide` across (half widths, at the ball and at the tail's end), set up to `spread` balls to the side and leaning up by `rise`; hottest at the ball, thinning to the tail. None is taller than a tongue of the ball's own fire, and the cap on a flame's height in the picture holds for them too. The tail thins toward its end: the width runs from the first to the second number of `wide` by the way along the tail to the power `taper`, the pieces grow shorter by `shorter` and weaker by `fade`, and up to `torn` of them are missing at the very end, so it ends in scraps. On the wire the crown of the ball's own fire is drawn in by `tuck`: a tongue born beside the ball stands close to it and splays less, so no lump of fire stands left and right of the ball.
// On the wire the fire starts at the glass: `hug` tongues rooted `hugAt` balls from the ball's middle, round the `hugArc` radians to each side of the way it came, each living `hugLife` seconds, `hugLong` balls long (shorter at the sides) and `hugWide` across, swept back along the wire; on that side the flames lap up to `lap` of a ball over the rim of the glass, never further. Every piece's heat is its own: a core of white-yellow no wider than `core` of the piece (`cool` at the most), an orange body, red-brown tips; the pieces stand `tallVary` uneven. `embers` small sparks are thrown back along the way with `emberBack` of the ball's speed and `emberOut` balls a second to the sides, living `emberLife`; `smoke` thin dark threads are left `smokeFrom` seconds behind the ball, `smokeSide` balls to the sides, for `smokeLife` seconds, `smokeDark` thick. The fire lights the glass: a warm uneven light on the rim of the glass on the fire's side (`rim` strong, no ring: it is broken and lies on that side only) and a warm light that falls off across the ball from that side (`wash`), drawn `before` balls nearer the lens. The stretched tail of the ball's own tongues is not drawn on the wire (`alone`: the share of it left out); the pieces of the one body lie closer together near the ball (`near`: the power of the way along the tail) and are fanned by up to `fan` radians to each side. The white-yellow lies only in the heart of the fire (`heart`: gone between the first two numbers of balls to the side and between the last two of balls behind the ball). An ember on the wire is at most `emberBig` times the stand's cap wide; the smoke goes `smokeGoes` of the way with the ball and is `smokeWide` across; it rises from the first to the sum of the two numbers of `smokeLift` balls over the wire in its life, as a thin wandering thread.
// The tongues that start at the glass are few (`hug`) and unlike: each has its own place round the rim, its own width (`hugWide`, half widths in balls, at its widest, a third of the way along) and length (`hugLong`, shorter at the sides by `hugSide`), breathes by `hugBreath` over `hugLife` seconds and ends in one soft tip; dark air stands between them. The white-yellow heart of the fire lies against the glass and fades back, never hotter than `hugHot` of the fire's colours (a yellow, no cream: a large tongue close to the lens is otherwise a pale field) (`hugHeart`: gone between the first two numbers of balls behind the ball's middle and between the last two of balls to the side).
// The ride does not end at the event `to`: the ball goes on down the spiral, and the fire stays the same fire for up to `after` seconds more, for as long as the ball is off the floor (its foot more than `RAIL.over` above its tier's floor on most of its last `aloft` film frames). So it ends where the ball lands, wherever the route puts that.
// The fire on the wire lights what is round it: the lamp that stands before the ball takes the fire's colour (`lamp`) and stands `lampBack` balls back along the way the ball came, over the fire, so the chrome beside the fire catches a warm light and not a white one ahead of the ball; the fire's own light on the table is `light` times as strong and of `lightColour`, and its pool on the floor `pool` times as strong. The smoke is threads `smokeLong` balls long along the way the ball came. The chrome is a mirror, so a lamp gives it only a pin of light: the fire's reflection is drawn on it, a thin broken warm line (`shineWide` page pixels to each side, thinner than the wire, `shineLift` nearer the lens, `shineLevel` strong) along each of the ramp's wires (`shine`: how far to each side of the ball's way and how far over its foot each pair lies) for `shineLong` balls back from the ball, strongest beside the fire. The tongues at the glass lean out from the way the ball came by `splay`. A tongue or a thread of smoke that points at the lens is not cut by the parts of the ramp that stand within `clearOf` balls before it (it is tested for depth that much nearer the lens, its place and size unchanged), and such a thread of smoke thins away: seen end-on it is a dark bar. The fire on the wire is drawn in a mesh of its own, late (`order`: after every part of the table and before the ball with the arrow), for the table's clear plastic is drawn late too: drawn before it, the fire would be veiled by every clear plate, in the plate's straight outline, whether the plate stands before the fire or behind it. On the ride the glow laid along the wires is drawn at `wires` of itself (0: a strip laid beside a wire reads as paint) and the white-gold corona at `corona` of itself (0: ahead of the ball it is a cream fan in the air).
// The fire's light on its own ball (film only) is not drawn here: the ball with the arrow is drawn by its own file, which reads the shape `pinfx.warm`, written while the clear ball burns. `v` = strength (0 to 1), the unit vector from the ball's middle toward the fire in page units (x right, y down the page, z up), then the light's colour (linear), then how the fire flickers at this moment as a factor about 1 (`flick`: by how much more or less, in time with the flames), then the colour of the true light the fire throws on what stands round the ball (`lamp`, linear: warm orange-yellow and not red, so a white thing goes warm white and not pink). On the coils of the garage (from `FIRE.coilFrom` to `FIRE.coilTo`) that colour is `coil`: white, for the arrow there is to read white against the pale decks. The fire lies back along the way the ball came (`back` film frames) and `up` above that, straight above a ball slower than `moves` balls a second; the strength is `level` off the wire, `ride` on it, `comet` in the last shot, and `stand` of that while the fire is taken down for the stand. In the two frames of a steel ball's burst within `burst` balls of the clear ball the light comes from the burst, in full.
export const WARM = { back: 3, up: 0.35, moves: 1.5, level: 1, ride: 1, comet: 1, stand: 0.8, colour: [1, 0.33, 0.05], burst: 4, flick: 0.15, lamp: [1, 0.55, 0.2], coil: [1, 1, 1] }
// The fire on the wire changes its shape from frame to frame: each of the `hug` tongues at the glass lives `hugLife` seconds only (about eight film frames), is born at a new place round the rim, grows to its length in the first `hugGrow` of its life and tears off at its tip as it dies. The tongues straight behind the ball are the longest and widest, so the fire is one tail, widest behind the ball and thinning to torn ends; the sheaf of pieces further back is left out (`sheaf` 0). Nothing of it is drawn inside the outline of the ball (`lap` 0, no wash and no rim light of mine on the glass: the file that draws the ball lays the warm edge itself, from `pinfx.warm`); the white-yellow heart is a thin broken line just outside the rim, between the two numbers of `hugHeart` balls from the outline, and the rest of a tongue is never hotter than `hugHot`. Under the fire on the wire a warm pool is laid on the table (laid, not added, so it shows on the pale street): `poolBack` balls back along the way the ball came, `poolWide` times the fire's own pool across, `poolLaid` strong at the most, in `poolColour`. The reflection on the wires is drawn only on the ramp itself (it thins over the last `close` seconds before the event `to` and is gone at it), and past that event, where the lens is close, no tongue is longer than `closeUp` balls. Where the film shows the scene slower than it runs (the shape `pinfx.ride` carries that rate as its fourth number, eased over `slowEase` frames), the fire is the fire of a ball that goes that much slower: its speed counts at that rate, a tongue at the glass is shorter by the rate to the power `slowLong`, and a tongue of its crown is left behind by `slowDrag` of the rate only, so the flames stay with the ball and stand no taller than it.
export const RIDE = { from: 'ramp-roll', to: 'spiral', after: 1.2, aloft: 5, ease: 0.08, pieces: 16, clear: 1.1, long: 3.6, flow: 40, tall: 1.5, wide: [0.36, 0.17], spread: 0.46, fan: 0.5, near: 1.7, alone: 1, heart: [0.12, 0.26, 0.8, 1.7], rise: 0.25, taper: 0.8, shorter: 0.45, torn: 0.75, fade: 0.35, tuck: 0.75, tallVary: [0.5, 1.5], hug: 8, hugAt: 0.4, hugArc: 1.2, hugLife: 0.14, hugLong: [1.3, 3.8], hugWide: [0.24, 0.62], hugSide: 0.72, hugGrow: 0.35, hugHeart: [0, 0.05], hugHot: 0.58, sheaf: 0, close: 0.1, closeUp: 2, hugFan: 0.9, lap: 0, core: 0.4, cool: 0.95, embers: 44, emberLife: 0.5, emberBack: 0.35, emberOut: [1.2, 5], emberBig: 2.29, smoke: 14, smokeFrom: 0.1, smokeLife: 0.5, smokeGoes: 0.8, smokeSide: 0.3, smokeDark: 0.8, smokeWide: [0.1, 0.24], smokeLong: 3.4, smokeLift: [0.7, 1.2], wires: 0, corona: 0, order: 899990, splay: 0.1, clearOf: 1.6, shine: [[58.15, 40], [36, 10]], shineLong: 3.2, shineWide: 2.6, shineLift: 9, shineLevel: 1.5, poolBack: 1.6, poolWide: 0.7, poolLaid: 0.62, poolColour: [1, 0.4, 0.05], lamp: [1, 0.74, 0.5], lampBack: 1.1, light: 2.6, lightColour: [1, 0.5, 0.16], pool: 3, rim: 0, wash: 0, before: 0.6, slowEase: 4, slowLong: 1.15, slowDrag: 1, slowTall: 0.8, slowCrown: 3.5, slowRise: 0.3, slowWide: 0.75, slowEdge: [0.45, 0.4], slowRoot: [0.01, 0.17], slowFew: 0.72, slowTip: [0.7, 0.4], slowEmber: [0.5, 0.5, 0.3], slowUp: [0.4, 1.5], slowDrop: 0.25, slowArc: 0.6, slowLift: [-0.3, 0.9], slowSplay: 0.4, slowPull: 2, slowOne: [0.3, 0.6, 0.35, 0.8, 0.5], slowBack: 0.12, slowFlat: 0.5, slowHold: [0.72, 1], slowLean: 0.5, slowBody: { smoke: [0.3, 0.45], wash: 0.22, from: [0.15, 0.5], gone: [0.3, 0.7], size: 1.75, long: 2.0, pull: 0.6, rise: 0.22, root: 0.45, curl: 0.5, swayHz: 2.2, sway: 0.5, wide: 0.9, taper: 0.85, breath: 0.25, lick: [1.2, 0.9, 2.4, 1.7], flow: [3.2, 4.6], tear: [0.22, 0.75, 0.3], pale: [0.02, 0.2], heat: 0.62, tipRed: 0.7, edge: 0.28 }, slowGone: [0.9, 1.3, 0.6], slowNear: [0.3, 0.8, 0.75] }

// The stand. Over `before` film frames, ending `full` frames ahead of the event `at`, the clear ball's fire is taken down to the fire of a ball at rest (under one ball high), so it never lies over what is behind the ball when it comes to a stand; `hold` frames after it that is let go (the ball stands by then). A ball slower than `still` balls a second stands; when it leaves, its fire grows back over `ease` film frames. While it stands a soft white-gold bloom lies above and behind it, its middle `bloomUp` ball radii over the ball's in the picture, on a piece `bloom` ball radii across (half width), gone at `bloomGone` balls a second; and gone where the lens stands close, where it would be one even pale field across the picture and no bloom (`close`: the ball's width as a share of half the frame's height, from which the bloom thins and where it is gone). The glass at the stand: from `glass[0]` film frames before the event `at` to `glass[1]` frames after it (eased over `glass[2]` frames outside both ends) nothing of the effects is drawn inside the outline of the ball with the arrow but what lies wholly behind the ball, and that at `through` of its strength at most; the arrow hides what is behind it, so nothing lies over the arrow's face. Outside the outline the fire is cooled for those frames, for the lens is close and the fire large in the picture: every tongue of the ball's own fire has its own fall of heat, `cool[0]` at the most (a yellow heart in the middle of its root, an orange body, a dark red tip that breaks into scraps; white only in the thin rim that hugs the ball), the white-gold corona at `cool[1]` of itself and the soft heat round it at `cool[2]`, so the fire is flames against the dark and no pale field. And no ember is wider in the picture there than `ember` of half the frame's height, and it is orange and dies red: a spark, no pale disc before the lens. The ground round the standing ball stays dark, so the clear glass reads clear and the flames stand against the dark: the bloom is drawn at `bloomLevel` of itself (0: not at all), every pool of the fire's light on the floor at `pool` of itself, and the burnt trail on the floor fades out toward the standing ball (gone within `trail[0]` balls of its middle, whole from `trail[1]`), so the ball does not stand in a black patch with a cut edge. And the fire on the standing ball is single tongues, not one mass: only `few` of the tongues that stay on the ball are drawn there, each `tall` taller and `slim` as wide, with an edge `edge` hard, so three to five of them stand free against the dark behind. And the fire starts at the glass there: `rim` tongues are rooted on the upper rim of the ball as the lens sees it (`rimAt` balls from its middle, within `rimArc` radians of the top to each side), each `rimLong` balls long and `rimWide` wide, no two a size, leaning `rimOut` outward and rising; each lives `rimLife` seconds, is born at a new place and tears off at its tip; its root is yellow (heat `rimHot` at the most), its body orange, its tip dark red. Each leans `rimAlong` along the rim toward the top of the ball before it rises, so it hugs the glass. Over them `wisps` thin threads of smoke rise and thin away, each living `wispLife` seconds, `wispDark` thick, `wispWide` balls wide at birth and death; the tail is blown aside as it rises (`wispSide` balls to the right of the ball's middle in the picture and `wispUp` above it, at birth and death), so it stands in the picture beside the tongues and not over the frame's edge. The fire lights the table round its ball: a true lamp of `warm[0]` power and `warmColour`, `warm[1]` balls above the ball's middle in the picture and `warm[2]` balls behind it, reaching `warm[3]` balls; the arrow's face stays white. The cinders in the cracks of a scorch glow at `lace` of themselves there (0: not at all), for close to the lens they are a net of gold lines on the floor. Each thread of the smoke is `wispLong` balls long (at birth and death), leans `wispLean` to the right as it rises, is drawn over the tips of the tongues and is dark and warm there (`wispTone` of the smoke's own colours): smoke lit by its fire, dark where it crosses a flame. And the fire's light lies on the glass on the fire's side, the upper side: a warm light that falls off across the ball from the top and is gone at its foot, `wash` strong at the most, drawn `washBack` balls behind the ball's middle, so the arrow stands before it and nothing of it lies on the arrow's face. No other fire stands as a wall behind the glass there: a tongue of a ball's own fire, the clear ball's tail or a steel ball's, thins away toward the standing ball (gone at its outline, whole from `wall` balls from its middle in the picture); the tongues rooted on its rim are its fire. Those have a found edge (`rimEdge`: the smaller, the harder) and stand apart (`rimApart`: how far each may stray from its own place on the rim, in places), so they are single flames with dark air between them; the light on the glass falls off across the ball between the two numbers of `washFall` (in ball radii toward the fire). Each of the `rim` tongues has its seat on the rim and keeps it from frame to frame (it strays by `rimApart` of a place at the most, once and for all); only its tip moves. Its height is its seat's own (`rimTall`: where between the two numbers of `rimLong` each seat stands, so the tallest is over three times the shortest and no two neighbours are a size), its width goes with its height (`rimWide`, half widths in balls). A tongue at the side of the ball (from `rimTurn` radians off the top, in full) lies along the rim first and then rises: it is bowed toward the glass by `rimBow` of its half width, drawn on a piece `rimQuad` times as wide as itself, and where it would lie inside the outline it is cut, so it follows the rim. A ball that moves (at `rimSpeed` balls a second in full) draws its tongues back along the way it came by `rimBack`. A tongue is solid: what stands behind it does not show through its body. Of the clear ball's other tongues, the tail left where the ball was, none is drawn at the stand: left behind the glass they are a wall, cut off the glass a lump. The smoke: one thread from each tongue, joined to it at `wispFrom` of its length, lit by the fire at its foot (`wispLit`) and grey above (`wispGrey`), so it is found on the dark wall; only the taller tongues (from `wispOf` of the way between the shortest and the tallest) smoke, and their smoke goes on the way the tongue points, turning upward. A scorch on the floor fades out toward the standing ball like the burnt trail (`scorch`, balls from its middle), and only one ember in `emberFewer` fewer is drawn there, no two a size. The pools of the steel balls' fires are drawn at `poolSteel` of themselves there and the cinders of the burnt trail glow at `lace` too: together, close to the lens, they are a brown speckled stain on the floor beside the ball; and the trail's soot is laid at `soot` of itself, for without its glow it is a dark band with no shape. At the stand the fire is one crown of single flames on the upper rim of the glass as the lens sees it, drawn on one piece that faces the lens (`crown`: for each flame its seat on the rim as an angle from the top of the ball, its own lean, its height and its half width at the foot in ball radii, its bend, whether licks break off above its tip, and how far inside the outline of the glass its foot shows, as a share of the radius: 1 for a flame that ends at the outline, less for a tongue that licks over the rim onto the front of the glass: that part of it is drawn a second time, late, after the ball, since the ball is drawn over the fire). The feet keep their seats and touch their neighbours; each flame tapers to a point (`crownWob`: how far its sides wander as they climb, in its own half widths, and the power of its taper) and is broader at its foot by `crownFoot`; between the flames low fire runs along the rim (`crownRim`: its least height and how much more it may rise, in radii, and between which angles from the top it thins away to nothing, so the crown ends by thinning along the rim and not in a corner), so the channels between the flames reach down to it (`crownGaps`: further dark gaps down to the glass, none now). A flame is drawn by how deep a place lies inside it, not by an outline: it is see-through over the outer `crownEdge[0]` of that depth and its colour climbs from red at the edge to its body's colour at `crownEdge[1]`, so every tongue and tip wears a thin red rim, the channels between two flames are dark orange-red, and nothing is a flat fill. The heat runs through `crownHeat` (deep red, red-orange, orange, yellow, and white only by the glass) by `crownTone`: the heat of the edge, how much the body adds, how much of that the tip loses, how much the heart adds, and the share of white in the heart; the heart is a yellow core in the flame's lower half, palest by the glass (`crownHeart`: its half width in the flame's own, and how far up the flame it reaches), the body's heat falls from root to tip (`crownFall`: from where to where along the flame), so three tones can be told apart in every tongue: yellow, orange, and a deep red tip and edge. A tip breaks into two or three loose licks (`crownLick`: how strongly, from where to where along the flame, and how fine the licks are across and along it) and thins to see-through (`crownThin`: by how much, and from where). The outline of a tongue is broken, so it is no leaf with one clean edge: torn finely and at a middle scale (`crownTear`: how fine and how strong the fine tear of the outer part is, then the same for the middle one, in waves a radius, and how fast each climbs, in radii a second: slow, for the film's shutter is open for a 120th of a second and a tear that moved further than a third of its own size in that time would be blurred away to one smooth edge); the outermost part is see-through (`crownEdge`: how deep into the flame the see-through part and the red reach, `crownSoft`: how slowly it fills in); on some tongues a gap opens below the tip and leaves a piece of flame loose above it (`crownLoose`: how strongly, and from where to where along the flame the gap opens and closes); some are forked (`crownFork`: how strongly, from where along the flame, how wide the split); and the red of the edge reaches now deeper, now less deep (`crownVary`: the least and the spread of its depth, and how much the edge's own heat changes), so it is no rim line of even width. The tips sway and are torn (`crownTorn`: by large licks, by small notches and by streaks drawn out along the flame, which climb at `crownFlow` radii a second, and how much of the streaks is taken off toward the tip; `crownQuick`: how fast a flame's height and its sway change, so no two film frames are one picture, yet slow enough that the open shutter does not smear a tip to a thread); what is left thin near a tip is taken off, so a tongue ends in a point with some body and no thread stands above it (`crownTip`: how much, and from where to where along the flame); a flame's height breathes between `crownBreath`[0] and the sum of the two of its own, so the tall ones stay the tall ones and the second stands well under the first; the red at the edge is uneven at the scale of the ball (`crownRed`: how deep it reaches where it is thin and where it is broad, in fifths of a radius; between which values of a slow noise it goes from the one to the other, so on about a third of the outline there is none; its share at the root and what the tip adds; the noise's scale and its speed); and darker veins rise through the body, so no even field of one colour stands in a tongue (`crownVein`: how many across a radius and along it, how far the large licks bend them, how fast they climb, between which values of their noise a vein stands, and how much heat it takes); a side flame leans out from the glass by `crownOut` of its seat's angle, and the whole crown leans against the way of the ball, `crownLean` at the most (`crownShare` of that in a flame's foot and in its bow). While the ball moves the red edge of its fire is kept (`crownMove`: how much further in the colour starts and ends its climb, and how much of the yellow heart is taken, at full speed). A wisp of its smoke wanders and bends (`crownWisp`: how often along it, how far, how strongly it curves to one side, and over how many radii that sets in), so none is straight. Its sparks there (`spark`): `clusters` handfuls of `each`, thrown up from the height of the flame tips (`from`, in balls over the ball's middle) in one direction `fan` radians wide, short and bright, falling and dying; every ember there is a dash, never a round bead: its piece is `least` to `most` times as long as it is wide, of which the bright part is about three fifths, it is deep orange (`colour`) and dies red, and while it is young a white-hot point stands in its middle (`heart`: between which depths inside the point it sets in, and between which shares of its life it cools; `point`: how many times shorter than the dash the point is), so a spark is brighter than the shards of a burst ball beside it and is not taken for one. One or two of the crown's feet lick a little over the front of the rim; deeper in than a twentieth of the ball such a lick is drawn at `crownIn` of its strength, so the glass stays clear. No glow is added round the fire (`crownGlow`: how strong, and how far it reaches in radii; on a bright table it read as a brown haze). From the tips of some flames soft grey smoke leaves (`crownSmoke`: its half width at the tip and its length in radii, how much it covers at the most, its grey, and how much wider it grows for each radius it climbs; `crownSmokeOf`: which flames, and how far each wisp drifts to the side as it rises): wide, see-through, torn softly, never a line, and never drawn over the glass. A second light, `washFront` (its strength, and from where to where across the ball it falls off, in radii toward the fire), lies before the glass and the arrow on the fire's side only: light on the arrow's upper edge, no shape. The scorch at a hit is laid at `burnt` of itself there, for the hits lie side by side and their burns run into one dark band beside the ball. The smoke of the steel balls is thinned to `steelSmoke` of itself there: close to the lens their threads together are a dark band over the floor beside the ball. A tongue on the rim is torn by noise that is as fine along it as across it (`torn`: how strongly its large licks and its small tears eat into it, and how fast each climbs, in half widths of the tongue a second), so its edge is ragged, and inside it darker red gaps stand between the hot streaks.
export const CALM = { at: 'flipper-save', before: 6, full: 3, hold: 3, still: 0.3, ease: 4, bloom: 2.7, bloomUp: 0.9, bloomGone: 0.6, close: [0.45, 0.65], glass: [1, 11, 2], through: 0.06, cool: [0.86, 0, 0.15], ember: 0.0024, bloomLevel: 0, pool: 0.035, lamp: [0, 2, 0, 0, 0], heat: [0.12, 0.7], trail: [1.1, 2.2], few: 0, tall: 0.45, slim: 0.8, edge: 0.2, crown: [[-1.22, -0.25, 0.35, 0.15, 0.25, 0, 1], [-0.95, -0.1, 0.6, 0.19, 0.2, 0, 0.87], [-0.66, 0.15, 0.3, 0.16, -0.15, 0, 1], [-0.38, -0.15, 1.1, 0.38, 0.22, 0, 1], [-0.02, 0.1, 0.56, 0.26, -0.2, 0, 0.93], [0.3, -0.1, 0.3, 0.16, 0.1, 0, 1], [0.58, 0.2, 0.72, 0.34, -0.2, 0, 0.88], [0.9, -0.05, 0.45, 0.19, 0.15, 0, 1], [1.25, 0.2, 0.32, 0.15, -0.2, 0, 1]], crownOut: 0.1, crownLean: 0.6, crownShare: [0.8, 1], crownMove: [0.15, 0.45, 0.3], crownWisp: [0.5, 1.6, 0.14, 0.8], spark: { least: 9, most: 15, heart: [0.3, 0.7, 0.3, 0.7], point: 3, colour: [1.4, 0.4, 0.05], clusters: 5, each: 5, life: 0.4, out: [0.6, 2.2], up: [0.8, 2.2], fan: 0.35, wide: 0.016, long: 0.006, apart: 0.015, from: [0.6, 0.9] }, crownFoot: 0.5, crownFlow: [16, 20], crownQuick: [12, 10], crownTorn: [1.6, 1.2, 2.4, 1], crownTip: [0.4, 0.5, 0.95], crownBreath: [0.8, 0.35], crownIn: 0.25, crownRed: [0.1, 1.2, 0.38, 0.5, 0.5, 1, 1.6, 0.3], crownVein: [4, 1.6, 2.5, 0.6, 0.42, 0.68, 0.5], crownEdge: [0.3, 0.8], crownSoft: 1, crownTear: [22, 1, 13, 0.6, 2, 3], crownLoose: [2.5, 0.5, 0.6, 0.68, 0.8], crownFork: [2.5, 0.4, 0.3], crownVary: [0.6, 0.8, 0.15], crownGlow: [0, 0.14], crownSmoke: [0.09, 0.7, 0, 0.25, 2.4], crownSmokeOf: [[1, -0.5], [4, -0.25], [7, 0.5]], crownGaps: [] as number[], crownRim: [0.05, 0.16, 1.3, 1.75], crownWob: [0.8, 0.7], crownTone: [0.12, 0.36, 0.42, 0.5, 0.5], crownFall: [0.25, 0.9], crownLick: [0, 0.25, 0.7, 3.2, 1.8], crownThin: [1, 0.6], crownHeart: [0.45, 0.42], crownHeat: [[0.62, 0.045, 0.0], [0.8, 0.085, 0.008], [1.35, 0.42, 0.03], [1.45, 0.85, 0.1], [1.5, 1.3, 0.6]], steelSmoke: 0, burnt: 0, rim: 0, rimArc: 1.75, rimAt: 0.5, rimLong: [0.26, 1.0], rimTall: [0.3, 0.75, 0.1, 1, 0.4, 0, 0.85, 0.25], rimWide: [0.06, 0.105], rimQuad: 3.2, rimBow: 1.1, rimTurn: 0.7, rimBack: 0.9, rimSpeed: 3, rimEdge: 0.12, rimApart: 0.35, rimLife: 0.3, rimAlong: 0.8, rimOut: 0.1, rimHot: 0.8, wisps: 0, wispLife: 0.6, wispDark: 1, wispWide: [0.11, 0.24], wispSide: [-0.05, 0.6], wispUp: [0.7, 1.05], wispLong: [0.8, 1.3], wispLean: 0.25, wispFrom: 0.6, wispOf: 0.4, wispLit: [0.2, 0.095, 0.055], wispGrey: [0.105, 0.098, 0.098], warm: [0, 0.35, 0.5, 1.4], warmColour: [1, 0.42, 0.1], wash: 0.02, washFront: [0.03, 0.05, 0.95], washBack: 0.3, washFall: [-0.85, 0.8], wall: 1.6, scorch: [1.3, 2.6], poolSteel: 0.025, soot: 0, torn: [1.25, 1.15, 7, 11], emberFewer: 0.8, lace: 0 }

// The comet: from the event `at` (the last shot) the clear ball's fire grows to this: its tongues live `life` times as long, are `wide` times as wide and burn `hot` hotter, `rise` seconds in. Its light on the table is `light` times the fire's and reaches `reach` times as far, its pool on the floor `pool` times as far. Behind its fire lies a dark edge of smoke so that it reads on a pale ground: `fringe` broad pieces, one every `fringeEvery` seconds of the way it came, `fringeLong` balls long, `fringeWide` across (half widths, from the ball to the end), `fringeDark` thick. Where its fire lies under the ball's rim a thin dark line just inside the rim keeps the rim readable, `rimLine` strong at the most in each tongue. Every `edgeEvery`-th tongue of the comet lays soot under itself, `edgeWide` times as wide and `edgeLong` times as long as it is, `edgeDark` thick: it shows only where no flame covers it. And its tongues end in a harder edge, by `edgeHard`, so their dark red tips are solid.
export const COMET = { at: 'last-shot', rise: 0.3, life: 1.6, wide: 2.3, hot: 1, light: 3.2, reach: 2.4, pool: 2.2, fringe: 6, fringeEvery: 0.03, fringeLong: 1.6, fringeWide: [2.4, 3.2], fringeDark: 0.55, coronaOut: 6, rimLine: 0.55, edgeEvery: 1, edgeWide: 1.3, edgeLong: 1.12, edgeOut: 0.04, edgeDark: 0.9, edgeHard: 0.8 }

// The burst of steam at the firehouse: at every event `at`, for `seconds`. `puffs` white puffs, born over the first `born` seconds, thrown `out` sideways (in the directions `turn`, away from the sign) and `up`, slowed by `drag` a second, `wide` across at birth and at the end, as thick as `level`. The fire blows it away: from the first event `clear` after it, it thins to `left` of itself within `clearSeconds`, so no wall of steam stands before the burning ball, the signs or the ramp.
export const STEAM = { at: 'firehouse-take', seconds: 1.5, puffs: 90, born: 0.45, out: [0.6, 6.5], up: [1, 4.5], drag: 2.6, wide: [0.3, 1.15], level: 0.24, high: 0.6, turn: [3.3, 6.1], clear: 'firehouse-kick', clearSeconds: 0.1, left: 0.03 }

// The blackouts. Each of `spans` names its events by kind (`nth`: which of that kind, 0 for every one) and how long the lamps stay out. The lamps go out within `snap` seconds; they slam back in a wave that runs down each tier in `wave` seconds, in `steps` jumps, with a flash of `over` that dies in `back` seconds. A span with `on` ends on the event of that kind nearest its end, if one lies within `within` seconds of it: the lamps come back with a snap on a strike. A lamp within `near` balls of a strike stays lit for `struck` seconds after it, blackout or not. While the lamps are out the clear ball glows as a coal (`coal`, of a full smoulder) if it does not burn, and where the blackout began `sparks` sparks fly for `sparkLife` seconds, thrown `sparkOut` sideways and `sparkUp` upward, falling at `sparkFall`.
export const BLACKOUT = {
  spans: [{ kind: 'tier-fall', nth: 2, seconds: 0.34, on: '', wave: 0.2 }, { kind: 'riot-blackout', nth: 0, seconds: 0.5, on: 'strike', wave: 0 }],
  within: 0.15,
  struck: 0.22,
  near: 2.2,
  snap: 0.03,
  wave: 0.2,
  steps: 4,
  over: 0.9,
  back: 0.18,
  coal: 1,
  sparks: 70,
  sparkLife: 0.7,
  sparkOut: [1, 9],
  sparkUp: [2, 12],
  sparkFall: 34,
  sparkColour: [1.5, 0.8, 0.2]
}

// The reply-all storm at the inbox: from the first of the events `from` before the fire is lit until the last `to` before it, at least `least` seconds.
// The paper blizzard: `sheets` sheets fly out of the inbox, `burst` of them in the first `burstSeconds` and the rest through the storm; thrown `out` sideways and `up`, slowed by `drag`, then fluttering down at `fall`, swaying `sway` to the side; a sheet is `size` across and long, tumbles `tumble` times a second and lies where it lands until `settle` seconds after the storm, when all fade in `fade` seconds.
// The lightning: a bolt jumps between two of the cups (the things whose id starts with `cups`) every `every` seconds and at every strike on a cup that comes at least `apart` seconds after the last such bolt; every `over`-th bolt, while the camera is within `overNear` balls of its cup, leaves the cups and arcs over the lens, `overClear` balls above it, to a place `overPast` times as far away; such a bolt is `overWide` times as wide, cut into `overPieces` pieces bent by `overJag` of its length, with `overForks` forks `overFork` of its length long; within `overFar` balls of the lens its pieces thin toward `overThin` of their width; a glow of `flash` balls stands at each end; it lives `bolt` seconds, is drawn in `pieces` pieces bent by `jag` of its length, arched `arch` of its length upward, `wide` across, from `high` over the floor, with `forks` forks that reach `fork` of its length, and is drawn anew `redraw` times a second. In the film, where the lens is known, no piece of any bolt is wider (half width) than `seenWide` of its distance from the lens, and a piece longer than `overPiece` of that distance is cut again into at most `overCuts` short pieces, each kinked aside by up to `overKink` of its length; no fork leaves a bolt where it is thinned near the lens: so the bolt is a fine jagged thread however close the lens is, and never a straight bar across the picture. Where a bolt stands on a lid, `crawl` small arcs `crawlLong` balls long creep out over the lid from it; and it throws a cold light on the floor round the cup's foot, laid on the floor (added light does not show on a pale floor): `poolWide` balls across (half width), `poolLevel` thick in `poolColour`, for the `pools` newest ends at most.
export const STORM = {
  from: ['inbox-take', 'ball-launch'],
  to: 'ball-gone',
  least: 1.5,
  sheets: 190,
  burst: 0.6,
  burstSeconds: 0.9,
  out: [1, 9],
  up: [3, 11],
  drag: 2.2,
  fall: 1.6,
  sway: 0.5,
  size: [0.42, 0.58],
  tumble: 2.2,
  settle: 2.5,
  fade: 0.6,
  paper: [0.66, 0.65, 0.61],
  cups: 'office.bumper.',
  every: 0.16,
  bolt: 0.14,
  pieces: 14,
  jag: 0.18,
  arch: 0.25,
  wide: 0.1,
  high: 1.15,
  forks: 4,
  fork: 1.1,
  redraw: 30,
  colour: [0.55, 0.85, 1.7],
  light: 1.2,
  apart: 0.09,
  flash: 1,
  over: 3,
  overNear: 9,
  overPast: 2.2,
  overClear: 1.6,
  overWide: 0.4,
  overPieces: 34,
  overJag: 0.07,
  overForks: 7,
  overFork: 0.3,
  overFar: 5,
  overThin: 0.2,
  overPiece: 0.03,
  overCuts: 16,
  overKink: 0.45,
  seenWide: 0.012,
  crawl: 5,
  crawlLong: 0.55,
  pools: 6,
  poolWide: 2,
  poolLevel: 0.8,
  poolColour: [0.5, 0.68, 0.98]
}

// The cups answer a hit in the storm: at every strike on a cup (an id that starts with `STORM.cups`) from the storm's start until the first event `until` after it, the lamp in the cup's steel ring flashes for `lamp` seconds and throws `light` on the floor within `reach` balls from `lampHigh` balls up, and coffee splashes over the rim on the side away from the ball: `drops` drops (a soft hit to a hard one), thrown `out` and `up` balls a second, `side` to the sides, falling at `fall`, each `wide` across and drawn out `long` seconds of its flight, from `rim` of the lid's radius out, at the height the rim has at that moment (the cup hops); gone after `life` seconds. The lamp's light is also laid on the floor as a warm pool (added light hardly shows on a pale floor): for `pool` seconds, `poolWide` balls across (half width), `poolOff` of the cup's radius toward the ball, `poolLevel` thick in `poolColour` (no channel of it at full, so it clips nothing), thinner under the cup's plate, for the `pools` newest hits at most.
export const CUP = { until: 'tier-fall', life: 0.5, lamp: 0.16, light: 1.3, reach: 2.6, lampHigh: 0.2, lampColour: [1, 0.84, 0.58], lampWide: 0.85, drops: [9, 17], out: [1, 4.4], side: 1.3, up: [2.5, 7.5], fall: 26, wide: [0.012, 0.045], long: 0.045, rim: 0.88, coffee: [0.1, 0.045, 0.018], foam: [0.42, 0.27, 0.14], pool: 0.085, pools: 6, poolWide: 1.6, poolOff: 0.25, poolLevel: 0.85, poolColour: [0.92, 0.5, 0.1] }

// The fireworks of the riot. Over the roofs: one at every `tenth` strike after the event `from` (the riot), `most` of them at most and none before it (none at all now: no coloured firework stands over the burning town), at a place over the tier the strike was on, `high` over its floor, after a rocket has climbed for `climb` seconds. And a burning steel ball bursts into one where it goes (`gone`). Each has `stars` stars thrown `out`, slowed by `drag`, falling at `fall`, living `seconds`, `wide` across and drawn `long` seconds of their speed long, in one of `colours`; its flash lights the table by `light`. At `gone` no stars are drawn (the pinball scene's own burst is the burst there): `embers` embers leave the place instead, thrown `emberOut` sideways and `emberUp` upward, falling at `emberFall`, living `emberLife` seconds, `emberWide` across and drawn `emberLong` seconds of their speed long, so they arc, fall and die; no two are a size (many small, a few large) and they are nearly round. With them goes the flash of the burst, at the steel ball's place: full for `burst[0]` film frames from the film frame of the event (its clock starts `lead` of a film frame before that frame, so each of the two frames holds one picture of the burst whole), dead `burst[1]` frames later; a solid piece `heart` balls across (half width), drawn `before` balls nearer the lens than the ball's middle so the steel does not hide it, with a white-hot middle in `heartColour`, an orange body and a dark red torn edge, which shrinks as it dies, inside an orange glow `glow` balls across in `glowColour` at `level[1]`, falling off outward with no edge, and neither wider in the picture than `most8` of half the frame's height (heart, glow), however close to the lens the ball bursts; and for those frames a true light of `burstLight` within `burstReach` balls on the table, the chrome and the glass. The burst is light, not lines, and has no ring. The two frames are unlike: in the first a small hard white core and short torn spokes of unlike length; in the second the core gone orange and ragged and a few torn scraps of hot steel thrown out, dark at their ends. For those two frames it lights what is round it: a warm pool of light on the floor under it (`laid`: its half width in balls, its strength in the first and in the second frame; `laidColour`), added to the floor and falling off from its middle to nothing, since laid flat on the dark floor it is an ochre stain; and a glow on the steel ball. The core and the spokes are drawn 1 / `big` times as large on their piece, and thin away toward its edge. After them nothing of the burst is bright: `puffs` puffs of dark smoke rise from the place at `puffUp` balls a second for `puffLife` seconds, `puffWide` across at birth and death, `puffDark` thick, and thin away. None now (`puffs` 0): every burst of the scene falls in the stand, close to the lens, where thin dark smoke lay over the lit bars of the floor as a shade and not as smoke.
export const WORKS = {
  tenth: 10,
  from: 'riot-blackout',
  most: 0,
  gone: 'ball-gone',
  high: [4.5, 7],
  climb: 0.3,
  stars: 34,
  out: [3, 11],
  drag: 3,
  fall: 5,
  seconds: 1.25,
  wide: 0.1,
  long: 0.11,
  embers: 13,
  emberLife: 0.9,
  emberOut: [1.5, 6],
  emberUp: [4, 11],
  emberFall: 30,
  emberLong: 0.008,
  emberWide: 0.075,
  burst: [2, 0],
  lead: 0.45,
  heart: 0.95,
  before: 0.55,
  heartColour: [1.5, 1.35, 1.0],
  glow: 1.0,
  glowColour: [1.1, 0.5, 0.1],
  level: [1.1, 0.9],
  most8: [0.5, 0.42],
  laid: [0.35, 0.6, 0.35],
  big: 0.5,
  laidColour: [1, 0.5, 0.12],
  puffs: 0,
  puffLife: 0.1,
  puffUp: 3.5,
  puffWide: [0.2, 0.45],
  puffDark: 0.8,
  core: [0.068, 0.115, 0.17],
  burstLight: 5,
  burstReach: 1.6,
  colours: [[1.5, 0.3, 0.08], [1.5, 1.0, 0.25], [0.25, 1.2, 1.5], [1.5, 0.25, 0.8], [0.45, 1.5, 0.4], [1.3, 1.3, 1.5]],
  light: 0.25
}

// One number from 0 to 1 for two whole numbers: the same in every run and on every machine.
export function chance(a: number, b: number): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
