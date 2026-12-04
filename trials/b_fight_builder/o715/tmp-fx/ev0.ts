import { fightPlaceAt, BLASTS, fightContacts } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { BLOWS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/film/blows'
for (const f of [9339, 9342, 9361, 9364, 9383, 9386, 9020, 9023, 9037, 9038, 9448, 9458, 9078, 9240, 9193]) console.log(f, fightPlaceAt(f)!.map(Math.round).join(','))
console.log(BLASTS.length, BLASTS.map((b) => b.leave + '>' + b.land + (b.both ? 'B' : '')).join(' '))
const c = fightContacts(); const n: Record<string, number> = {}; for (const k of c) n[k.kind] = (n[k.kind] ?? 0) + 1; console.log(n, BLOWS.length, BLOWS.filter((b) => b.kind === 'blast').length, BLOWS.filter((b) => b.kind === 'kick').length, BLOWS.filter((b) => b.kind !== 'blast' && b.force >= 0.6).length)
