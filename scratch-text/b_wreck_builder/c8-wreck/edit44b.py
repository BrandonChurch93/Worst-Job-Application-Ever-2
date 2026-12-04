def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/arena/wounds/index.ts',[
 ("pose(view: BossView, upright?: number, light?: (e: Emitter) => void): void; dispose(): void }",
  "pose(view: BossView, upright?: number, light?: (e: Emitter) => void, faded?: Readonly<Record<string, number>> | null): void; dispose(): void }"),
 ("  const pose = (_view: BossView, upright = 0): void => {","  const pose = (_view: BossView, upright = 0, _light?: (e: Emitter) => void, faded?: Readonly<Record<string, number>> | null): void => {"),
 ("    stands?.pose(f)\n","    stands?.pose(f, faded)\n"),
])
edit('src/arena/wounds/stands.ts',[
 ("import { ARENA, PAGE } from '../layout'","import { ARENA, PAGE, PILLARS } from '../layout'"),
 ("pose(frame: number): void; dispose(): void }","pose(frame: number, faded?: Readonly<Record<string, number>> | null): void; dispose(): void }"),
 ("    pose: (frame) => {","    pose: (frame, faded) => {"),
 ("        const on = frame >= b.c.born\n","        // (The camera helper, 6:47 PM MT: a grey slab stood close behind him at 9842 to 9858.) A cut pillar's stump and its fallen half follow the lens: where the camera has faded that pillar\n        // out of a low lens's way (the arena's `fade`, by the pillar's id) they are not drawn either, from STUMP_FADE of the fade on.\n        const on = frame >= b.c.born && (faded?.[PILLARS[b.c.index]!.id] ?? 0) < STUMP_FADE\n"),
 ("// How finely a column's section is cut","// How far the camera has faded a pillar out of a low lens's way (0 to 1) from which its stump and fallen half are not drawn.\nexport const STUMP_FADE = 0.5\n\n// How finely a column's section is cut"),
])
edit('src/arena/wounds/furrow.ts',[
 ("  front: { speed: 14, deep: 14 },","  // (7:10 PM MT, for the camera helper's trial lens over the cut, 9864 to 9899: at 20 px a frame the front stands 240 px past the button at 9864 and reaches the far wall at 9897, inside that lens.)\n  front: { speed: 20, deep: 14 },"),
])
