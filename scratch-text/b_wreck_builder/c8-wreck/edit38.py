def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
S='src/arena/wounds/stuff.ts'
rep(S,"import { ARENA, PAGE, SLABS, inset } from '../layout'\n","import { ARENA, PAGE, SLABS, inset } from '../layout'\nimport { walkLine } from '../clear'\nimport { WORDS } from './arrow'\n")
rep(S,"    float hair = step( abs( dot( d, normalize( vD.xy ) ) ), 1.3 ) * step( 0.5, nearCut * ( 0.55 + 0.9 * wNoise( vP * 0.04 + 3.0 ) ) );\n","""    float hair = step( abs( dot( d, normalize( vD.xy ) ) ), 1.3 ) * step( 0.5, nearCut * ( 0.55 + 0.9 * wNoise( vP * 0.04 + 3.0 ) ) );
    // (The Builder, 5:51 PM MT: nothing lies across the arrow or the words, dark or pale.) No hairline within HAIR_OFF.walk px of the line the arrow walks to the button, none within HAIR_OFF.words px of the words.
    {
      vec2 wa = vec2( ${g(walkLine().from.x - PAGE.w / 2)}, ${g(PAGE.h / 2 - walkLine().from.y)} ), wb = vec2( ${g(walkLine().to.x - PAGE.w / 2)}, ${g(PAGE.h / 2 - walkLine().to.y)} );
      float wt = clamp( dot( vX - wa, wb - wa ) / dot( wb - wa, wb - wa ), 0.0, 1.0 );
      hair *= step( ${g(HAIR_OFF.walk)}, distance( vX, wa + ( wb - wa ) * wt ) );
      hair *= step( ${g(HAIR_OFF.words)}, length( max( abs( vX - vec2( ${g(WORDS.x - PAGE.w / 2)}, ${g(PAGE.h / 2 - WORDS.y)} ) ) - vec2( ${g(WORDS.half[0])}, ${g(WORDS.half[1])} ), 0.0 ) ) );
    }
""")
rep(S,"import { WORDS } from './arrow'\n","import { WORDS } from './arrow'\n\n// How far from the arrow's last walk and from the words over the button a crack's dark hairline stays by day, px.\nexport const HAIR_OFF = { walk: 190, words: 60 } as const\nconst g = (v: number): string => v.toFixed(1)\n")
F='src/arena/wounds/furrow.ts'
rep(F,"  if (high > FURROW.rim.lie && behindWalk(px, py, half)) return false\n","  // (The Builder, 5:51 PM MT: every slab of the lips off the arrow's walk from 10070 to the press: none there, standing or lying.)\n  if (behindWalk(px, py, half)) return false\n")
T='tests/c8-wounds-furrow.test.ts'
rep(T,"""      const high = p.long * Math.sin(p.tip)
      if (high <= FURROW.rim.lie) continue
""","")
rep(T,"it('stands no slab behind the walking arrow and lays nothing on the words: north of his walk within rim.head px of it the lip plates lie low, and no plate or piece lies on \\\"Click to submit\\\"', () => {","it('has no slab of the lips behind the walking arrow and lays nothing on the words: none north of his walk within rim.head px of it, standing or lying, and no plate or piece on \\\"Click to submit\\\"', () => {")
rep(T,"    expect(seen).toBeGreaterThanOrEqual(20)\n    // The rule looks north","    expect(seen).toBeGreaterThanOrEqual(60)\n    // The rule looks north")
